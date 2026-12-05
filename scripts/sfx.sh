#!/usr/bin/env bash
# Generates the sound effects in public/sfx from ffmpeg's synthesisers, so the
# repository owns them outright (no third-party licence). Re-run after editing.
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
gen() { ffmpeg -loglevel error -y -f lavfi -i "$2" -ar 48000 -ac 1 "$1.wav"; }

# Short rising blip: an item appears.
gen pop "aevalsrc=0.6*sin(2*PI*t*(500+2500*t))*exp(-28*t):d=0.16"
# Filtered noise swell: the scene changes.
gen whoosh "anoisesrc=d=0.45:c=pink:a=0.6,highpass=f=400,lowpass=f=2800,afade=t=in:d=0.18,afade=t=out:st=0.18:d=0.27"
# Two-note chime: the takeaway lands.
gen chime "aevalsrc=0.35*sin(2*PI*880*t)*exp(-5*t)+0.3*sin(2*PI*1320*(t-0.09))*exp(-5*(t-0.09))*gte(t\,0.09):d=0.9"
# Soft tick: a bar segment grows.
gen tick "aevalsrc=0.4*sin(2*PI*1800*t)*exp(-60*t):d=0.06"
