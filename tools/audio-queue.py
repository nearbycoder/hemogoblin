#!/usr/bin/env python3
"""Queue every cue in audio/script.json on a local SFX Studio install. Finished cues are not re-rendered.
usage: tools/audio-queue.py SFX_BINARY SFX_PROJECT_DIR"""
import json, pathlib, subprocess, sys
sfx, project = sys.argv[1:3]
for c in json.loads((pathlib.Path(__file__).parent.parent / "audio/script.json").read_text()):
    cmd = [sfx, "-p", project, "--json", "generate", c["kind"], "--async", "--name", c["id"], "--request-id", c.get("take", c["id"])]
    for k in ("prompt", "provider", "voice", "language", "direction", "duration", "seed"):
        if k in c: cmd += [f"--{k}", str(c[k])]
    if c.get("loop"): cmd.append("--loop")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(c["id"], r.stderr.strip() or r.stdout.strip())
