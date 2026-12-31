#!/usr/bin/env python3
"""
Import a native-speaker recording into the game.

    python tools/import_audio.py osh bird  path/to/bird.m4a
    python tools/import_audio.py otj water path/to/water.m4a
    python tools/import_audio.py osh "good morning" path/to/greeting.wav

<name> is the ENGLISH meaning of the word or phrase (so it keeps working even if the
spelling in the CSV changes). The clip is saved as audio/<lang>/en-<name>.mp3 after
trimming leading/trailing silence and matching the loudness. Then the manifest
(audio/manifest.js, which also holds the lip-sync data) is rebuilt.

Needs ffmpeg on your PATH. Originals are kept in audio/originals/<lang>/.
"""
import array
import math
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_data import audio_key  # noqa: E402

FFMPEG = shutil.which("ffmpeg")


def decode(path, sr=16000):
    p = subprocess.run([FFMPEG, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True)
    a = array.array("h"); a.frombytes(p.stdout[: len(p.stdout) // 2 * 2])
    return a, sr


def speech_span(samples, sr, hop_s=0.02):
    hop = int(sr * hop_s)
    rms = [math.sqrt(sum(s * s for s in samples[i:i + hop]) / hop) for i in range(0, len(samples) - hop, hop)]
    peak = max(rms) or 1
    act = [r > peak * 0.08 for r in rms]
    first = next((i for i, a in enumerate(act) if a), 0)
    last = len(act) - 1 - next((i for i, a in enumerate(reversed(act)) if a), 0)
    return first * hop_s, (last + 1) * hop_s, max(abs(s) for s in samples) / 32768


def import_clip(lang, name, src):
    if not FFMPEG:
        sys.exit("ffmpeg is needed for importing (https://ffmpeg.org). Or copy an mp3 to audio/%s/en-<name>.mp3 yourself." % lang)
    src = Path(src)
    samples, sr = decode(src)
    t0, t1, peak = speech_span(samples, sr)
    start, end = max(0.0, t0 - 0.12), t1 + 0.25
    gain_db = max(-6.0, min(18.0, -3.0 - 20 * math.log10(max(peak, 1e-4))))
    key = "en-" + audio_key(name)
    out = ROOT / "audio" / lang / f"{key}.mp3"
    out.parent.mkdir(parents=True, exist_ok=True)
    keep = ROOT / "audio" / "originals" / lang
    keep.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, keep / f"{audio_key(name)}{''.join(src.suffixes)}")
    dur = end - start
    af = f"volume={gain_db:.1f}dB,afade=t=in:d=0.02,afade=t=out:st={max(0, dur - 0.12):.3f}:d=0.1"
    subprocess.run([FFMPEG, "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", str(src), "-af", af, "-ac", "1", "-ar", "44100", "-b:a", "96k", str(out)], check=True)
    print(f"  {lang}/{key}.mp3  speech {t0:.2f}-{t1:.2f}s -> clip {dur:.2f}s, gain {gain_db:+.1f} dB")
    return out


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("osh", "otj", "en"):
        sys.exit(__doc__)
    import_clip(sys.argv[1], sys.argv[2], sys.argv[3])
    import build_data
    build_data.build()
