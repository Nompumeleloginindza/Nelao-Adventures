#!/usr/bin/env python3
"""
Recording checklist for real voices.

Browsers cannot promise a South African child voice or correct Oshiwambo / Otjiherero
pronunciation. The game therefore plays a recording whenever one exists:

    audio/en/<key>.mp3    Nelao's English lines   (record with a South African girl / child-like voice)
    audio/osh/<key>.mp3   Oshiwambo words & phrases  (record with a fluent speaker)
    audio/otj/<key>.mp3   Otjiherero words & phrases (record with a fluent speaker)

This script writes audio/recording_checklist.csv listing every clip, the exact text to
read, and the exact file name to use (and whether you already have it).
After adding files, run:  python tools/build_data.py   (or python serve.py)

Always get consent from speakers (and a parent/guardian for child voices).
"""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_data import audio_key  # noqa: E402  (same key function the game uses)


def load_content():
    txt = (ROOT / "data" / "content.js").read_text(encoding="utf-8")
    return json.loads(txt[txt.index("{"): txt.rindex("}") + 1])


def have(folder, key):
    d = ROOT / "audio" / folder
    return any((d / f"{key}{ext}").exists() for ext in (".mp3", ".wav", ".ogg", ".m4a"))


def main():
    c = load_content()
    langs = c["languages"]
    clips = {}  # (folder, key) -> text

    def add(folder, text):
        clips.setdefault((folder, audio_key(text)), text)

    def flat(v):
        if isinstance(v, dict):
            for x in v.values():
                yield from flat(x)
        elif isinstance(v, list):
            for x in v:
                yield from flat(x)
        else:
            yield v

    for t in flat(list(c["script"].values())):
        if True:
            if "{lang}" in t or "{en}" in t:
                for L in langs.values():
                    if "{en}" in t:
                        for w in L["words"]:
                            add("en", t.replace("{lang}", L["name"]).replace("{en}", w["en"]))
                    else:
                        add("en", t.replace("{lang}", L["name"]))
            else:
                add("en", t)
    for code, stories in c["stories"].items():
        for s in stories:
            for pg in s["pages"]:
                add("en", pg["say"])
    for code, L in langs.items():
        for w in L["words"]:
            add(code, w["tr"])
        for p in L["phrases"]:
            add(code, p["tr"])
    for code, stories in c["stories"].items():
        for s in stories:
            for pg in s["pages"]:
                add(code, pg["native"]["tr"])
                if pg.get("extra"):
                    add(code, pg["extra"]["tr"])

    out = ROOT / "audio" / "recording_checklist.csv"
    rows = sorted(clips.items(), key=lambda kv: (kv[0][0], kv[0][1]))
    with open(out, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["folder", "file_name_without_extension", "text_to_read", "recorded_already"])
        for (folder, key), text in rows:
            w.writerow([folder, key, text, "yes" if have(folder, key) else "no"])
    total = len(rows)
    done = sum(1 for (folder, key), _ in rows if have(folder, key))
    print(f"Wrote {out.relative_to(ROOT)}: {total} clips, {done} recorded, {total - done} to go.")
    for folder in ("en", "osh", "otj"):
        n = sum(1 for (fo, _) in clips if fo == folder)
        print(f"  audio/{folder}: {n} clips")


if __name__ == "__main__":
    main()
