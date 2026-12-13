#!/bin/sh
set -eu
cd "$(dirname "$0")"
export BENCH_PORT=8096 BENCH_HOST_LAYERS=1 BENCH_LAYER_CAP=8
export WAZE_STATUS="$PWD/bench/.data/waze/status.json" WAZE_CTL="$PWD/bench/.data/waze/ctl.sock"
node bench/fake-waze.js bench/.data/waze --state showing &
map_pid=$!
trap 'kill "$map_pid" 2>/dev/null || true' EXIT
node bench/server.js x5bench
