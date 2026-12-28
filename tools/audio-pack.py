#!/usr/bin/env python3
"""Turn finished SFX Studio takes into web/audio/*.mp3 plus a manifest. Re-run any time; only new takes are encoded.
usage: tools/audio-pack.py SFX_PROJECT_DIR"""
import json, pathlib, sqlite3, subprocess, sys
root = pathlib.Path(__file__).parent.parent; proj = pathlib.Path(sys.argv[1]); out = root / "web/audio"
script = json.loads((root / "audio/script.json").read_text()); want = {c["id"]: c for c in script}
db = sqlite3.connect(f"file:{proj}/.sfx/studio.sqlite3?mode=ro", uri=True)
jobs = {k: a for k, a in db.execute("select request_key, asset from jobs where state='completed'")}
takes = {i: json.loads(p) for i, p in db.execute("select id, payload from assets")}
done = json.loads((root / "audio/takes.json").read_text()) if (root / "audio/takes.json").exists() else {}
trim = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.01,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,"
for id, c in want.items():
    asset = jobs.get(c.get("take", id)); take = takes.get(asset)
    if not take or (done.get(id) == asset and (out / f"{id}.mp3").exists()): continue
    af, br = {"music": ("loudnorm=I=-17:TP=-1.5", "112k"), "sfx": (trim + "loudnorm=I=-16:TP=-1.5", "64k"), "voice": (trim + "highpass=f=70,loudnorm=I=-15:TP=-1.2", "56k")}[c["kind"]]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", proj / take["path"], "-af", af, "-ar", "44100", "-ac", "2" if c["kind"] == "music" else "1", "-c:a", "libmp3lame", "-b:a", br, "-map_metadata", "-1", out / f"{id}.mp3"], check=True)
    done[id] = asset
(root / "audio/takes.json").write_text(json.dumps(done, indent=1, sort_keys=True) + "\n")
(out / "manifest.json").write_text(json.dumps({"files": sorted(i for i in want if (out / f"{i}.mp3").exists()), "lines": {i: c["prompt"] for i, c in want.items() if c["kind"] == "voice"}}, ensure_ascii=False))
print(len(list(out.glob("*.mp3"))), "of", len(want), "cues,", round(sum(f.stat().st_size for f in out.glob("*.mp3")) / 1e6, 2), "MB")
