#!/usr/bin/env bash
set -euo pipefail

image='mcr.microsoft.com/playwright:v1.65.2-noble@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5'
# Use the same fonts, browser executable, and system libraries for every baseline.
docker run --rm --init --ipc=host --network none --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e CI=true -e NEXT_TELEMETRY_DISABLED=1 \
  -v "$PWD:/portfolio:rw" -w /portfolio "$image" \
  node node_modules/@playwright/test/cli.js test --config=playwright.visual.config.ts "$@"
