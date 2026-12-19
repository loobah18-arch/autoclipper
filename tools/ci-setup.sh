#!/usr/bin/env bash
# Shared CI setup: OS libraries headless Chrome needs (Ubuntu 24.04 names, falling back to 22.04) + npm deps.
set -euo pipefail
sudo apt-get update -qq
sudo apt-get install -y -qq ffmpeg libnss3 libnspr4 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libatspi2.0-0t64 fonts-liberation \
  || sudo apt-get install -y -qq ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libgdk-pixbuf2.0-0 libpango-1.0-0 libcairo2
npm ci
