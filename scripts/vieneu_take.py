# Reads one narration take with a VieNeu-TTS preset voice (v3 Turbo, on the
# CPU through ONNX Runtime; free, nothing leaves the machine). Called by
# scripts/build.ts for the vieneu-* voices.
#
# Usage: python scripts/vieneu_take.py <preset> <text file> <out.wav>
#
# The text may carry inline tags:
#   [cười] [thở dài] [hắng giọng] [ừm]   voiced by the model itself
#   [0.5] [1] [1,5] [2s]                 a pause of that many seconds (≤ 10),
#                                        made here: the open model reads a
#                                        number in brackets aloud
# Any other tag is an error, so a typo is never read out or dropped silently.
import re
import sys

import numpy as np

VOICED = {"cười", "thở dài", "hắng giọng", "ừm"}
PAUSE = re.compile(r"^(\d+(?:[.,]\d+)?)\s*(?:s|giây)?$")
TAG = re.compile(r"\[([^\]]*)\]")


def pieces(text: str):
    """Splits the text at pause tags: ("text", str) and ("pause", seconds)."""
    out, last = [], 0
    for m in TAG.finditer(text):
        inner = m.group(1).strip()
        pause = PAUSE.match(inner)
        if pause:
            out.append(("text", text[last:m.start()]))
            seconds = float(pause.group(1).replace(",", "."))
            if seconds > 10:
                sys.exit(f"Pause [{inner}] is over 10 s; stack pauses instead")
            out.append(("pause", seconds))
            last = m.end()
        elif inner.lower() not in VOICED:
            sys.exit(f"Unknown tag [{inner}]: use {', '.join(f'[{t}]' for t in sorted(VOICED))} or a pause like [0.5]")
    out.append(("text", text[last:]))
    # Text with no letters in it (only punctuation left by a tag) is skipped.
    return [(k, v) for k, v in out if k == "pause" or re.search(r"\w", v)]


def main() -> None:
    preset, text_file, out_file = sys.argv[1:4]
    text = open(text_file, encoding="utf-8").read().strip()
    from vieneu import Vieneu

    tts = Vieneu()
    rate = 48000
    parts = []
    for kind, value in pieces(text):
        if kind == "pause":
            parts.append(np.zeros(int(value * rate), dtype=np.float32))
        else:
            parts.append(np.asarray(tts.infer(value.strip(), voice=preset), dtype=np.float32))
    audio = np.concatenate(parts) if parts else np.zeros(0, dtype=np.float32)
    # 16-bit PCM mono at the model's rate; build.ts resamples it.
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes()
    import wave

    with wave.open(out_file, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)


if __name__ == "__main__":
    main()
