#!/usr/bin/env bash
set -euo pipefail

image='mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579'
# Use the same fonts, browser executable, and system libraries for every baseline.
docker run --rm --init --ipc=host --network none --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e CI=true -e NEXT_TELEMETRY_DISABLED=1 \
  -v "$PWD:/portfolio:rw" -w /portfolio "$image" \
  node node_modules/@playwright/test/cli.js test --config=playwright.visual.config.ts "$@"
