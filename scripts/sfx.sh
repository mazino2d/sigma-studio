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
# Low thump with a rattle: a fist on the table.
gen thud "aevalsrc=0.9*sin(2*PI*t*(140-260*t))*exp(-14*t)+0.25*(random(0)*2-1)*exp(-40*t):d=0.45"
# Short low punch: a stamp lands.
gen stamp "aevalsrc=0.8*sin(2*PI*t*(220-300*t))*exp(-22*t)+0.3*(random(0)*2-1)*exp(-70*t):d=0.25"
# Soft tick: a bar segment grows.
gen tick "aevalsrc=0.4*sin(2*PI*1800*t)*exp(-60*t):d=0.06"
# Spring wobble: Sigma is surprised.
gen boing "aevalsrc=0.5*sin(2*PI*t*(260+90*sin(2*PI*14*t)*exp(-4*t)+300*t))*exp(-5*t):d=0.55"
# Bright bell: Sigma gets it (the lightbulb).
gen ding "aevalsrc=0.4*sin(2*PI*1568*t)*exp(-6*t)+0.2*sin(2*PI*3136*t)*exp(-9*t)+0.1*sin(2*PI*4704*t)*exp(-12*t):d=0.8"
# Rising swell (noise and a climbing tone), 1.2 s: builds up to a reveal and
# ends on its cue.
gen riser "aevalsrc=0.25*sin(2*PI*t*(200+500*t*t))*(t/1.2)^2+0.35*(random(0)*2-1)*(t/1.2)^3:d=1.2,highpass=f=300,afade=t=out:st=1.15:d=0.05"
# Deep hit with a noisy tail: the reveal lands.
gen impact "aevalsrc=1.0*sin(2*PI*t*(90-60*t))*exp(-4*t)+0.35*(random(0)*2-1)*exp(-9*t):d=1.0,lowpass=f=3000"
# Record scratch: the story stops short ("khoan đã").
gen scratch "aevalsrc=0.5*(random(0)*2-1)*sin(2*PI*t*(40-90*t))*exp(-6*t)+0.3*sin(2*PI*t*(900-2200*t))*exp(-8*t):d=0.35,bandpass=f=1500:w=1800"
# laugh.wav (Sigma laughs) is not synthesised here: it is the narration voice
# saying "Há há há há há!" (Google Text-to-Speech, vi-VN-Chirp3-HD-Orus),
# trimmed and pitched up 1.3x for a cartoon voice:
#   ffmpeg -i tts.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,
#     silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate=48000*1.3,
#     aresample=48000,afade=t=out:st=1.0:d=0.2" -ac 1 laugh.wav
