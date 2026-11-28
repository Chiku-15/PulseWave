#!/usr/bin/env python3
# Sinkronkan baseline js/data.js dengan angka real terbaru dari
# data/stats.json (title+cat match). Entry yang hanya ada di data.js
# (mis. stage music show) dibiarkan apa adanya.
import json
import re
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_JS = os.path.join(ROOT, "js", "data.js")
STATS = os.path.join(ROOT, "data", "stats.json")

stats = json.load(open(STATS))
src = open(DATA_JS).read()

# Peta (title, cat) -> video real
real = {}
for gid, g in stats["groups"].items():
    for v in g.get("yt", {}).get("videos", []):
        real[(v["title"], v["cat"])] = v

vid_pat = re.compile(
    r'\{ title: "([^"]+)",\s*cat: "(mv|pv|dp)",\s*released: "([\d-]+)",\s*daily: (\d+),\s*total: (\d+)(, id: "[^"]+")?\s*\}'
)
patched = [0]

def patch_video(match):
    title, cat, released, daily, total, idpart = match.groups()
    v = real.get((title, cat))
    if not v:
        return match.group(0)
    patched.append(1)
    new_id = ', id: "%s"' % v["id"] if v.get("id") else (idpart or "")
    return '{ title: "%s", cat: "%s", released: "%s", daily: %s, total: %s }' % (
        title, cat, released, v.get("daily", int(daily)), v["total"])[:-2] + new_id + " }" if False else \
        '{ title: "%s", cat: "%s", released: "%s", daily: %s, total: %s%s }' % (
        title, cat, released, v.get("daily", int(daily)), v["total"], new_id)

src = vid_pat.sub(patch_video, src)
open(DATA_JS, "w").write(src)
print("OK — %d entri video data.js disinkronkan dengan stats.json" % len(patched))
