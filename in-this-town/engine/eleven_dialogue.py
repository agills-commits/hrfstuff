"""Print the ElevenLabs dialogue list for an episode: one item per script line, markup stripped.
Usage: python3 engine/eleven_dialogue.py <ep-dir> [voice_id]"""
import json, re, sys
ep = sys.argv[1]
vid = sys.argv[2] if len(sys.argv) > 2 else "73a45c18-0c56-4642-a61e-f6b303f8ded1"
out = []
for line in open(f"{ep}/script.txt"):
    t = re.sub(r"\[[^\]]*\]|\{[^}]*\}", "", line).replace("|", "").replace("*", "")
    t = re.sub(r"\s+", " ", t).strip()
    if t:
        out.append({"text": t, "voice_type": "preset", "voice_id": vid})
print(json.dumps(out))
