"""
Turn Instagram reels into blog-ready media, locally (ffmpeg + Pillow, no paid API).

Input: a manifest JSON list, one entry per reel (written from the ScrapeCreators results):
  {
    "shortcode": "DgcmK7nxFcY",
    "slug": "kitchen-design-back-pain",          # blog URL + media folder name
    "folder": "kitchen-back-pain",               # optional, defaults to slug
    "created_at": "2026-12-02T12:56:53Z",        # Instagram post time
    "video_url": "https://...mp4",               # expires within hours: run soon after fetching
    "segments": [{"start": 0.0, "end": 3.8, "text": "..."}],   # transcript with timestamps
    "kicker": "Kitchen",                         # chip on the thumbnail
    "thumbTitle": "Your kitchen is quietly *breaking your back*",
    "frames": [9, 26, 34, 39, 46],               # optional: seconds to grab; auto-picked if missing
    "thumbFrames": [39, 2]                       # optional: seconds for the thumbnail cards
  }

For each reel it writes into public/images/blog/<folder>/:
  reel.mp4 (540w, web-ready) · poster.jpg · f<sec>.webp photos (600x1067, 9:16) · thumb.webp (1280x720)
and a contact sheet in scripts/blog/_work/<slug>/sheet.jpg to review frame choices.

  python scripts/blog/prepare_reels.py manifest.json [--only slug1,slug2] [--skip-video]
"""
import argparse
import json
import os
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from thumbnail import make as make_thumb  # noqa: E402


def ff(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True)


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    ).stdout
    return float(out.strip() or 0)


def auto_frames(segments, duration, n=5):
    """Pick n moments spread over the talk: midpoints of evenly spaced transcript segments."""
    mids = [round((s["start"] + s["end"]) / 2, 1) for s in segments or [] if s.get("end")]
    mids = [m for m in mids if 1.5 < m < duration - 1.5]
    if len(mids) >= n:
        step = len(mids) / n
        return [mids[int(i * step + step / 2)] for i in range(n)]
    return [round(duration * (i + 1) / (n + 1), 1) for i in range(n)]


def prepare(entry, skip_video=False):
    slug = entry["slug"]
    folder = entry.get("folder") or slug
    out = os.path.join(ROOT, "public", "images", "blog", folder)
    work = os.path.join(HERE, "_work", slug)
    os.makedirs(out, exist_ok=True)
    os.makedirs(work, exist_ok=True)

    src = os.path.join(work, "source.mp4")
    if not os.path.exists(src):
        code = entry.get("shortcode", "")
        cached = os.path.join(HERE, "_work", "_dl", f"{code}.mp4")
        if code and os.path.exists(cached):
            src = cached  # downloaded earlier with yt-dlp
        elif code and subprocess.run(
            ["yt-dlp", "-q", "--no-warnings", "-f", "b[ext=mp4]/b", "-o", cached,
             f"https://www.instagram.com/p/{code}/"], timeout=180).returncode == 0 and os.path.exists(cached):
            src = cached
        else:
            req = urllib.request.Request(entry["video_url"], headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=120) as r, open(src, "wb") as f:
                f.write(r.read())
    dur = probe_duration(src)

    if not skip_video:
        ff("-i", src, "-vf", "scale=480:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "30",
           "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k", "-ac", "1",
           "-movflags", "+faststart", os.path.join(out, "reel.mp4"))
        ff("-ss", "1.5", "-i", src, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4",
           os.path.join(out, "poster.jpg"))

    frames = entry.get("frames") or auto_frames(entry.get("segments"), dur)
    names = []
    for t in frames:
        name = f"f{str(t).replace('.', '_')}.webp"
        # full 9:16 frame: the reels' diagrams sit in the top half, the presenter below
        ff("-ss", str(t), "-i", src, "-frames:v", "1",
           "-vf", "scale=600:-2", "-c:v", "libwebp", "-quality", "76",
           os.path.join(out, name))
        names.append(name)

    # Contact sheet to review the picks
    inputs = []
    for n in names:
        inputs += ["-i", os.path.join(out, n)]
    ff(*inputs, "-filter_complex", f"hstack={len(names)},scale=1500:-1", os.path.join(work, "sheet.jpg"))

    # Thumbnail: full-height frames for the cards
    tf = entry.get("thumbFrames") or [frames[min(2, len(frames) - 1)], frames[0]]
    pngs = []
    for t in tf[:2]:
        p = os.path.join(work, f"t{t}.png")
        ff("-ss", str(t), "-i", src, "-frames:v", "1", p)
        pngs.append(p)
    date = (entry.get("created_at") or "")[:10]
    make_thumb(pngs, entry.get("thumbTitle") or slug.replace("-", " "), entry.get("kicker") or "Design",
               date, os.path.join(out, "thumb.webp"))

    return {"slug": slug, "folder": folder, "duration": round(dur), "photos": names,
            "sheet": os.path.join(work, "sheet.jpg")}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("manifest")
    p.add_argument("--only", default="", help="comma-separated slugs")
    p.add_argument("--skip-video", action="store_true", help="don't re-encode reel.mp4/poster")
    a = p.parse_args()
    entries = json.load(open(a.manifest, encoding="utf-8"))
    only = {s for s in a.only.split(",") if s}
    for e in entries:
        if only and e["slug"] not in only:
            continue
        try:
            print(json.dumps(prepare(e, a.skip_video)))
        except Exception as ex:  # keep going: one expired URL shouldn't stop the batch
            print(json.dumps({"slug": e.get("slug"), "error": str(ex)}))
