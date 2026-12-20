#!/usr/bin/env python3
"""Soundtrack for "In This Town: Never Blink" — 30.0 s, 44.1 kHz stereo.

Reads the timed narration lines straight from src/timeline.js (single source of truth),
voices them with Kokoro on CPU (skipped with --no-voice for local score tests), and
synthesizes an original score + sound effects with numpy only.

Usage:
  python3 tools/make_audio.py --out audio.wav              # full mix (needs kokoro)
  python3 tools/make_audio.py --out audio.wav --no-voice   # score + SFX only (numpy)
"""
import argparse
import json
import re
import wave

import numpy as np

SR = 44100
DUR = 30.0
N = int(SR * DUR)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


D2, A2, C3, D3, E3, F3, G3, A3, C4, D4, E4, F4, G4, A4, C5, D5, E5, F5, G5, A5, B5, C6, D6, E6 = (
    hz(m) for m in (38, 45, 48, 50, 52, 53, 55, 57, 60, 62, 64, 65, 67, 69, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88)
)
GS2 = hz(44)  # tritone tension under the pedestal beat


# --------------------------------------------------------------------------- io
def load_narration(path):
    """Returns (lines, beats|None). v1 lines: narrator/am_onyx. v2: per-character voice/pitch."""
    src = open(path, encoding="utf-8").read()
    block = re.search(r"export const NARRATION = \[(.*?)\];", src, re.S)
    if not block:
        raise SystemExit(f"no NARRATION block in {path}")
    items = []
    for ln in block.group(1).splitlines():
        m = re.search(r"start:\s*([0-9.]+)", ln)
        t = re.search(r"text:\s*'((?:\\.|[^'\\])*)'", ln)
        if not m or not t:
            continue
        sp = re.search(r"speaker:\s*'([^']*)'", ln)
        vo = re.search(r"voice:\s*'([^']*)'", ln)
        pi = re.search(r"pitch:\s*([0-9.]+)", ln)
        items.append({
            "start": float(m.group(1)),
            "text": t.group(1).replace("\\'", "'").replace('\\"', '"'),
            "speaker": sp.group(1) if sp else "narrator",
            "voice": vo.group(1) if vo else "am_onyx",
            "pitch": float(pi.group(1)) if pi else 1.0,
        })
    if len(items) < 8:
        raise SystemExit(f"only {len(items)} narration lines parsed from {path}")
    beats = None
    bm = re.search(r"export const BEATS = \{([^}]*)\}", src)
    if bm:
        beats = {k: float(v) for k, v in re.findall(r'"?(\w+)"?\s*:\s*([0-9.]+)', bm.group(1))}
    return items, beats


def write_wav(path, x):
    pcm = (np.clip(x, -0.98, 0.98) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ------------------------------------------------------------------ primitives
def stereo(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1).astype(np.float32)


def add(buf, start, sig, gain=1.0, pan=0.0):
    if sig.ndim == 1:
        sig = stereo(sig, pan)
    i0 = int(round(start * SR))
    if i0 >= N:
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    seg = sig[: N - i0]
    buf[i0:i0 + len(seg)] += (gain * seg).astype(np.float32)


def norm_peak(x, amp):
    m = float(np.max(np.abs(x))) or 1.0
    return x * (amp / m)


def bandnoise(n, lo, hi, seed=0):
    r = np.random.default_rng(seed)
    x = r.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    mask = np.ones_like(f)
    if lo:
        mask *= 1.0 / (1.0 + (lo / np.maximum(f, 1e-3)) ** 4)
    if hi:
        mask *= 1.0 / (1.0 + (f / hi) ** 4)
    y = np.fft.irfft(X * mask, n)
    return (y / (np.max(np.abs(y)) + 1e-9)).astype(np.float32)


def interp_resample(x, out_len):
    out_len = max(1, int(out_len))
    if out_len == len(x):
        return x
    return np.interp(np.linspace(0, len(x) - 1, out_len), np.arange(len(x)), x).astype(np.float32)


# ------------------------------------------------------------------ instruments
def bell(freq, dur=1.6, amp=0.13, decay=0.62):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = np.zeros(n, dtype=np.float64)
    for k, a, d in ((1, 1.0, 1.0), (2.01, 0.4, 0.55), (3.02, 0.18, 0.32), (4.15, 0.09, 0.2)):
        x += a * np.sin(2 * np.pi * freq * k * t + 0.07 * k) * np.exp(-t / (decay * d))
    x *= np.minimum(1.0, t / 0.004)
    f = int(SR * 0.04)
    x[-f:] *= np.linspace(1, 0, f)
    return norm_peak(x, amp).astype(np.float32)


def pluck(freq, dur=0.5, amp=0.2, decay=0.11, harm=5):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = np.zeros(n, dtype=np.float64)
    for k in range(1, harm + 1):
        x += (1.0 / k ** 1.35) * np.sin(2 * np.pi * freq * k * t + 0.1 * k) * np.exp(-t * k * decay * 2.4)
    x *= np.minimum(1.0, t / 0.003)
    f = int(SR * 0.03)
    x[-f:] *= np.linspace(1, 0, f)
    return norm_peak(x, amp).astype(np.float32)


def pad(freqs, dur, amp=0.13, attack=1.4, release=1.6, bright=0.3):
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(freqs):
        for det, pan in ((-0.003, -0.65), (0.003, 0.65), (0.0, 0.0)):
            ff = f * (1 + det)
            w = (
                np.sin(2 * np.pi * ff * t)
                + bright * np.sin(2 * np.pi * 2 * ff * t + 0.3)
                + 0.45 * bright * np.sin(2 * np.pi * 3 * ff * t + 1.1)
            )
            w *= 0.72 + 0.28 * np.sin(2 * np.pi * (0.11 + 0.025 * i) * t + i * 1.3)
            a = 0.5 + 0.5 * np.sin(pan * 1.25)
            L += w * (1 - a)
            R += w * a
    env = np.clip(np.minimum(1.0, t / attack) * np.minimum(1.0, (dur - t) / release), 0, 1)
    x = np.stack([L * env, R * env], axis=1)
    return (norm_peak(x, amp)).astype(np.float32)


def stab(freqs, dur=1.2, amp=0.45):
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for f in freqs:
        for det, pan in ((-0.004, -0.55), (0.004, 0.55), (0.0, 0.0)):
            ph = 2 * np.pi * f * (1 + det) * t
            w = sum((1.0 / k) * np.sin(k * ph + 0.2 * k) for k in range(1, 9))
            a = 0.5 + 0.5 * np.sin(pan * 1.3)
            L += w * (1 - a)
            R += w * a
    env = np.minimum(1.0, t / 0.02) * np.exp(-t / (dur * 0.42))
    f = int(SR * 0.08)
    env[-f:] *= np.linspace(1, 0, f)
    x = np.stack([L * env, R * env], axis=1)
    return norm_peak(x, amp).astype(np.float32)


def boom(f0=95.0, f1=36.0, dur=1.3, amp=0.8, noise=0.22):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 14)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.26)) * np.minimum(1.0, t / 0.002)
    if noise:
        x = x + noise * bandnoise(n, 50, 700, seed=int(f0 * 7 + dur * 10)) * np.exp(-t / 0.08)
    f_ = int(SR * 0.06)
    x[-f_:] *= np.linspace(1, 0, f_)
    return norm_peak(x, amp).astype(np.float32)


def thump(amp=0.3, freq=62.0, dur=0.24):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = freq * (0.62 + 0.38 * np.exp(-t * 22))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20) * np.minimum(1.0, t / 0.003)
    return norm_peak(x, amp).astype(np.float32)


def tick(amp=0.06, hi=False, dur=0.06):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = bandnoise(n, 2200 if hi else 1400, 7000, seed=31 if hi else 17) * np.exp(-t * 90)
    x += 0.5 * np.sin(2 * np.pi * (3200 if hi else 2100) * t) * np.exp(-t * 120)
    return norm_peak(x, amp).astype(np.float32)


def crash(dur=1.2, amp=0.25, seed=3):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = bandnoise(n, 2500, 9000, seed=seed) * np.exp(-t / (dur * 0.35)) * np.minimum(1.0, t / 0.004)
    return norm_peak(x, amp).astype(np.float32)


def riser(dur=1.6, amp=0.25, seed=9, f_lo=350, f_hi=6500):
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    x = bandnoise(n, f_lo, f_hi, seed=seed) * (u ** 2.2)
    x += 0.35 * np.sin(2 * np.pi * np.cumsum(220 * 2 ** (u * 2.6)) / SR) * (u ** 2.5)
    f = int(SR * 0.02)
    x[-f:] *= np.linspace(1, 0, f)
    return norm_peak(x, amp).astype(np.float32)


def footstep(amp=0.18, seed=5):
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    x = bandnoise(n, 70, 520, seed=seed) * np.exp(-t * 42)
    x += 0.5 * np.sin(2 * np.pi * (110 + 25 * np.exp(-t * 40)) * t) * np.exp(-t * 38)
    return norm_peak(x, amp).astype(np.float32)


# ------------------------------------------------------------------------ score
def build_score(beats=None):
    is_v2 = beats is not None
    TC = beats["climax"] if is_v2 else 14.86
    TR = beats["reveal"] if is_v2 else 21.0
    TF = beats["finale"] if is_v2 else 27.92
    TH = (TF - 1.04) if is_v2 else 26.88
    mus = np.zeros((N, 2), np.float32)
    sfx = np.zeros((N, 2), np.float32)

    def pz(start, freqs, dur, amp, **kw):
        add(mus, start, pad(freqs, dur, amp, **kw))

    # pads: indigo dread -> playful relief -> tritone unease -> driving Dm -> resolve
    pz(0.0, [D2, A2, D3, F3], 9.8, 0.15, attack=1.1, release=2.6)
    pz(8.2, [D2, A2, F3, E4], 6.9, 0.15, attack=1.8, release=1.7, bright=0.36)
    pz(15.3, [F3 / 2, C3, A3, E4], 4.2, 0.11, attack=0.5, release=0.9)
    pz(19.4, [D2, GS2, D3, C4], 1.75, 0.14, attack=0.35, release=0.5, bright=0.2)
    pz(20.95, [D2, A2, D3, F3, A3], 7.05, 0.17, attack=0.22, release=0.7, bright=0.42)
    pz(27.85, [D2, A2, D3, F3, A3, C4, D4], 2.45, 0.17, attack=0.08, release=1.9, bright=0.36)

    def bells(start, notes, amp=0.13, pan_alt=0.3):
        for i, (t0, f) in enumerate(notes):
            add(mus, start + t0, bell(f, amp=amp), pan=pan_alt * np.sin(i * 1.9 + 0.4))

    # eerie music-box phrases
    bells(0.0, [(0.3, A5), (0.95, D6)], amp=0.11)
    bells(0.0, [(1.72, D5), (2.75, A4), (3.55, F5), (4.75, E5), (5.35, D5), (6.1, A4),
                (6.85, F5), (7.55, G5), (8.45, E5), (9.15, D5)], amp=0.125)
    bells(0.0, [(15.45, A5), (16.15, D6), (16.72, B5)], amp=0.095)
    bells(0.0, [(19.5, E5), (19.93, C5), (20.34, A4), (20.74, F4)], amp=0.135)
    bells(0.0, [(21.05, D6), (21.48, A5), (22.72, C6), (23.1, A5), (23.5, F5),
                (23.95, D6), (24.35, A5), (24.8, C6), (25.15, E6)], amp=0.085)
    bells(0.0, [(27.95, D5), (28.48, F5), (28.98, A5), (29.45, D6)], amp=0.15, pan_alt=0.45)

    def plucks(notes, amp=0.2, **kw):
        for i, (t0, f) in enumerate(notes):
            add(mus, t0, pluck(f, amp=amp, **kw), pan=0.25 * np.sin(i * 1.3))

    # 15.65 Mika turns, 17.4 smug laugh: cheeky F-major pizzicato
    t = 15.78
    for i, f in enumerate([F3, C4, A3, F3, C4, A3, F3, C4]):
        add(mus, t + i * 0.255, pluck(f, amp=0.2, decay=0.1))
    t = 17.45
    cycle = [F3, A3, C4, A3, F3, C4, G3, C4, A3, F3, A3, C4, D4, C4, A3, C4, F3, A3, C4, A3, F3, A3, G3, C4, A3]
    for i, f in enumerate(cycle):
        add(mus, t + i * 0.205, pluck(f, amp=0.2 if i % 2 else 0.24, decay=0.075), pan=0.3 * np.sin(i * 1.1))
    for i, f in enumerate([D5, F5, A5, F5]):  # laugh sparkle
        add(mus, 17.95 + i * 0.11, pluck(f * 2, amp=0.11, decay=0.05, harm=3))

    # driving bass ostinato through the climax stretch (v1: 21.2-25.35)
    pattern = [D2, D2, D2, F3 / 4, D2, A2, C3, A2]
    step = 0.268
    k = 0
    t = TR + 0.2
    while t < TR + 4.36:
        f = pattern[k % len(pattern)]
        amp = 0.2 + 0.08 * min(1.0, (t - TR - 0.2) / 3.6)
        add(mus, t, pluck(f, dur=0.42, amp=amp, decay=0.085, harm=4), pan=-0.1)
        add(mus, t + step / 2, tick(0.05, hi=k % 2 == 0), pan=0.45)
        k += 1
        t += step

    # 25.4-26.8 sneak-run marimba + footfalls (v1 rooftop run only)
    if not is_v2:
        run_notes = [D3, F3, A3, C4, D4, F4, A4, C5, D5, F5, A5, C6]
        t = 25.44
        i = 0
        while t < 26.74:
            add(mus, t, pluck(run_notes[i % len(run_notes)], dur=0.3, amp=0.17, decay=0.05, harm=3),
                pan=0.35 * np.sin(i * 0.9))
            i += 1
            t += 0.108
        for j in range(9):
            add(sfx, 25.42 + j * 0.153, footstep(0.17, seed=10 + j), pan=-0.25 + 0.05 * j)

    # 26.95-27.75 HEY! scramble
    t = 26.98
    for i, f in enumerate([A4, C5, D5, F5, A5, D6]):
        add(mus, t + i * 0.13, pluck(f, amp=0.2, decay=0.06), pan=0.3 * np.sin(i * 1.5))
    bells(0.0, [(28.2, D6), (28.75, A5)], amp=0.08)

    # ---------------- SFX / hits ------------------------------------------------
    # heartbeat building into the climax (v1: the count-up)
    t = TC - 5.41
    while t < TC - 0.18:
        u = (t - (TC - 5.41)) / 5.23
        a = 0.14 + 0.3 * u
        add(sfx, t, thump(a, 60), pan=0.0)
        add(sfx, t + 0.19 - 0.05 * u, thump(a * 0.7, 52), pan=0.0)
        add(sfx, t, tick(0.035 + 0.02 * u, hi=False), pan=0.35)
        t += 0.86 - 0.36 * u

    # ticking clockwork under the climax stretch
    for j in range(14):
        add(sfx, TR + 0.2 + j * 0.302, tick(0.055, hi=j % 2 == 0), pan=-0.3 if j % 2 else 0.3)
    if not is_v2:
        for tt in (23.9, 25.11):  # boot taps
            add(sfx, tt, thump(0.3, 70, dur=0.2))

    # risers into the big beats
    add(sfx, TC - 1.6, riser(1.6, 0.26, seed=11))
    add(sfx, TC - 0.9, crash(0.9, 0.16, seed=12))
    add(sfx, TR - 0.48, riser(0.48, 0.2, seed=13, f_lo=300, f_hi=5000))
    add(sfx, TH - 0.66, riser(0.65, 0.22, seed=14, f_lo=350, f_hi=6000))
    add(sfx, TF - 0.42, riser(0.4, 0.2, seed=15, f_lo=500, f_hi=7000))

    # climax BOOM (v1: the blink blackout)
    add(sfx, TC, boom(100, 34, 1.5, 0.85))
    add(sfx, TC, stab([D2, A2, D3], dur=1.0, amp=0.4))
    add(sfx, TC, crash(1.1, 0.22, seed=21))
    if not is_v2:
        add(sfx, TC + 0.32, boom(70, 42, 0.7, 0.3, noise=0.1))
        add(sfx, TC + 0.26, riser(0.28, 0.12, seed=22, f_lo=200, f_hi=1400))

    # reveal hit
    add(sfx, TR, boom(105, 34, 1.8, 0.8))
    add(sfx, TR, stab([D2, A2, D3, F3], dur=1.7, amp=0.46))
    add(sfx, TR, crash(1.4, 0.28, seed=23))

    # HEY! hit
    add(sfx, TH, boom(115, 40, 0.9, 0.7))
    add(sfx, TH, stab([D3, A3, D4, F4], dur=0.85, amp=0.5))
    add(sfx, TH, crash(0.8, 0.26, seed=24))

    # finale
    add(sfx, TF, boom(100, 32, 2.2, 0.9))
    add(sfx, TF, stab([D2, A2, D3, F3, A3, D4], dur=2.1, amp=0.5))
    add(sfx, TF + 0.03, crash(2.2, 0.22, seed=25))

    return mus, sfx


# ----------------------------------------------------------------------- voice
def narrate(lines, out_path):
    from kokoro import KPipeline

    pipe = KPipeline(lang_code="a")
    sr = 24000
    dry = np.zeros(N, dtype=np.float32)
    report = []
    for i, ln in enumerate(lines):
        start, text = ln["start"], ln["text"]
        voice, pitch = ln.get("voice", "am_onyx"), float(ln.get("pitch", 1.0))
        nxt = lines[i + 1]["start"] if i + 1 < len(lines) else DUR - 0.15
        chunks = [np.asarray(a, dtype=np.float32) for _, _, a in pipe(text, voice=voice, speed=1.0)
                  if a is not None and len(a)]
        seg = np.concatenate(chunks) if chunks else np.zeros(1, np.float32)
        keep = np.where(np.abs(seg) > 0.012 * max(0.01, float(np.max(np.abs(seg)))))[0]
        if len(keep):
            seg = seg[max(0, keep[0] - 480): min(len(seg), keep[-1] + 720)]
        if abs(pitch - 1.0) > 0.01 and len(seg) > 16:
            seg = interp_resample(seg, max(16, int(len(seg) / pitch)))
        raw_dur = len(seg) / sr
        avail = nxt - start - 0.06
        speedup = 1.0
        if raw_dur > avail:
            speedup = raw_dur / avail
            seg = interp_resample(seg, int(avail * sr))
        seg44 = interp_resample(seg, round(len(seg) / sr * SR))
        i0 = int(round(start * SR))
        m = min(len(seg44), N - i0)
        dry[i0:i0 + m] += seg44[:m]
        report.append({"start": start, "speaker": ln.get("speaker", "narrator"), "voice": voice,
                       "pitch": pitch, "dur": round(len(seg44) / SR, 2), "avail": round(avail, 2),
                       "speedup": round(speedup, 3), "text": text})
    pk = float(np.max(np.abs(dry))) or 1.0
    dry *= 0.8 / pk

    # short synthetic hall so voices sit in the scene
    r = np.random.default_rng(5)
    n_ir = int(SR * 1.15)
    ir = r.standard_normal(n_ir) * np.exp(-np.arange(n_ir) / SR / 0.3)
    ir[0] = 1.0
    L = N + n_ir - 1
    wet = np.fft.irfft(np.fft.rfft(dry.astype(np.float64), L) * np.fft.rfft(ir, L))[:N]
    wet = (wet / (np.max(np.abs(wet)) + 1e-9)) * 0.15
    voice_st = np.stack([dry + wet, dry + wet], axis=1).astype(np.float32)
    json.dump(report, open(out_path, "w"), indent=1)
    print("voice lines:", len(report), "max speedup:", max(x["speedup"] for x in report))
    return voice_st, report


# ------------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeline", default="src/episode.js")
    ap.add_argument("--out", default="audio.wav")
    ap.add_argument("--no-voice", action="store_true", help="score + SFX only (no Kokoro needed)")
    ap.add_argument("--voice-report", default="narration.json")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()

    lines0, beats = load_narration(a.timeline)  # parse only (no Kokoro import) — also drives --no-voice beats
    mus, sfx = build_score(beats)
    voice = np.zeros((N, 2), np.float32)
    if not a.no_voice:
        voice, _ = narrate(lines0, a.voice_report)
    else:
        print("--no-voice: score + SFX only")

    # music sits under narration; SFX hits stay punchy
    mix = mus * 0.95 + sfx * 0.92 + voice * 1.0
    # global fades: tiny fade-in, 0.3 s fade-out at the very end
    fi = int(SR * 0.02)
    fo = int(SR * 0.3)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    pk = float(np.max(np.abs(mix))) or 1.0
    if pk > 0.94:
        mix *= 0.94 / pk
    write_wav(a.out, mix)

    def rms_db(x):
        return round(20 * np.log10(float(np.sqrt(np.mean(x ** 2))) + 1e-9), 1)

    stats = {
        "seconds": N / SR, "peak": round(float(np.max(np.abs(mix))), 3),
        "rms_db": rms_db(mix), "music_rms_db": rms_db(mus), "sfx_rms_db": rms_db(sfx),
        "voice_rms_db": rms_db(voice),
        "sec_rms": [rms_db(mix[i * SR:(i + 1) * SR]) for i in range(int(DUR))],
    }
    assert mix.shape == (N, 2) and np.isfinite(mix).all(), "bad mix"
    assert stats["peak"] > 0.5, "mix too quiet"
    print(json.dumps({k: v for k, v in stats.items() if k != "sec_rms"}))
    print("per-second RMS dB:", stats["sec_rms"])
    if a.selftest:
        assert stats["peak"] <= 0.941, "clipping"
        assert stats["rms_db"] > -30, "mix almost silent"
        assert min(stats["sec_rms"]) > -46, "unexpected silent second"
        print("selftest ok")


if __name__ == "__main__":
    main()
