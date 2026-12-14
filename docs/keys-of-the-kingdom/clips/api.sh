#!/usr/bin/env bash
# Calls SimpliGen's local control API through Windows curl (the API listens on Windows localhost).
# Usage: api.sh GET /status   |   api.sh POST /generate body.json
method=$1; route=$2; body=$3
W='C:\Users\b2mus\.simpligen-agent'
args=(-s -m 120 -X "$method" -H "@$W\\auth-header.txt" -H 'Content-Type: application/json')
if [ -n "$body" ]; then
  cp "$body" /mnt/c/Users/b2mus/.simpligen-agent/body.json
  args+=(--data-binary "@$W\\body.json")
fi
cd /mnt/c && /mnt/c/Windows/System32/curl.exe "${args[@]}" "http://127.0.0.1:48199$route" </dev/null | tr -d '\r'
