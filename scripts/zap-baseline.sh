#!/usr/bin/env bash
set -euo pipefail

image='ghcr.io/zaproxy/zaproxy:stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c'
report_dir="$(mktemp -d)"
trap 'rm -rf -- "$report_dir"' EXIT
# The image runs as its unprivileged zap user, which needs write access only here.
chmod a+rwx "$report_dir"
mkdir -p reports/zap

result=0
for app in web api; do
  if [[ "$app" == web ]]; then
    target='http://127.0.0.1:3000/'
  else
    target='http://127.0.0.1:4000/v1/projects'
  fi
  status=0
  docker run --rm --network host \
    -v "$report_dir:/zap/wrk:rw" \
    -v "$PWD/scripts/zap-policy.conf:/zap/wrk/policy.conf:ro" \
    "$image" zap-baseline.py -t "$target" -c policy.conf -m 1 -T 6 -J "$app.json" -r "$app.html" || status=$?
  for extension in json html; do
    if [[ -s "$report_dir/$app.$extension" ]]; then
      cp -- "$report_dir/$app.$extension" "reports/zap/$app.$extension"
    else
      status=3
    fi
  done
  if (( status != 0 )); then result=$status; fi
done
exit "$result"
