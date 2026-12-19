#!/usr/bin/env python3
"""
PulseWave — Auto-Update Stats (YouTube Data API v3 + Delta Kenaikan + Spotify Ready)
Jadwal GitHub Actions: 2x sehari (12:00 KST / 10:00 WIB & 00:00 KST / 22:00 WIB).
Menggunakan Python standard library saja (tanpa perlu pip install).
Output disimpan ke: data/live-stats.json
"""

from __future__ import annotations

import base64
import datetime as dt
import json
import os
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "data" / "live-stats.json"


def http_get_json(url: str, headers: dict[str, str] | None = None) -> dict:
    req = urllib.request.Request(url, headers=headers or {"User-Agent": "PulseWaveBot/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_post_json(url: str, data: dict[str, str], headers: dict[str, str]) -> dict:
    encoded = urllib.parse.urlencode(data).encode("utf-8")
    req = urllib.request.Request(url, data=encoded, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def parse_utc(ts: str | None) -> dt.datetime | None:
    if not ts:
        return None
    try:
        return dt.datetime.strptime(ts, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
    except Exception:
        return None


def fetch_youtube(api_key: str, handle: str, prev_yt: dict | None, prev_updated_utc: str | None, now_utc: dt.datetime) -> dict:
    clean_handle = handle.lstrip("@")
    ch_url = (
        "https://www.googleapis.com/youtube/v3/channels?"
        + urllib.parse.urlencode({
            "part": "snippet,statistics,contentDetails",
            "forHandle": clean_handle,
            "key": api_key,
        })
    )
    ch_data = http_get_json(ch_url)
    items = ch_data.get("items") or []
    if not items:
        raise RuntimeError(f"Channel YouTube @{clean_handle} tidak ditemukan.")

    ch = items[0]
    stats = ch.get("statistics", {})
    total_views = int(stats.get("viewCount", 0))
    subscribers = int(stats.get("subscriberCount", 0))
    video_count = int(stats.get("videoCount", 0))

    # Hitung kenaikan nyata (delta) dari snapshot sebelumnya
    prev_views = int((prev_yt or {}).get("totalViews") or 0)
    prev_subs = int((prev_yt or {}).get("subscribers") or 0)
    delta_views = None
    delta_subs = None
    delta_hours = None

    if prev_views > 0 and total_views != prev_views:
        delta_views = max(0, total_views - prev_views)
        delta_subs = subscribers - prev_subs
        prev_dt = parse_utc(prev_updated_utc)
        if prev_dt:
            delta_hours = round(max(0.1, (now_utc - prev_dt).total_seconds() / 3600.0), 1)
    else:
        # Pertahankan delta terakhir jika angka API belum bergeser
        delta_views = (prev_yt or {}).get("deltaViews")
        delta_subs = (prev_yt or {}).get("deltaSubscribers")
        delta_hours = (prev_yt or {}).get("deltaHours")
        prev_views = (prev_yt or {}).get("prevTotalViews", prev_views)
        prev_subs = (prev_yt or {}).get("prevSubscribers", prev_subs)

    uploads_id = (ch.get("contentDetails") or {}).get("relatedPlaylists", {}).get("uploads", "")
    recent_videos = []
    if uploads_id:
        pl_url = (
            "https://www.googleapis.com/youtube/v3/playlistItems?"
            + urllib.parse.urlencode({
                "part": "contentDetails",
                "playlistId": uploads_id,
                "maxResults": 12,
                "key": api_key,
            })
        )
        pl_data = http_get_json(pl_url)
        video_ids = [
            it["contentDetails"]["videoId"]
            for it in (pl_data.get("items") or [])
            if it.get("contentDetails", {}).get("videoId")
        ]
        if video_ids:
            v_url = (
                "https://www.googleapis.com/youtube/v3/videos?"
                + urllib.parse.urlencode({
                    "part": "snippet,statistics",
                    "id": ",".join(video_ids),
                    "key": api_key,
                })
            )
            v_data = http_get_json(v_url)
            for v in v_data.get("items") or []:
                vs = v.get("statistics", {})
                sn = v.get("snippet", {})
                recent_videos.append({
                    "id": v.get("id"),
                    "title": sn.get("title"),
                    "publishedAt": sn.get("publishedAt"),
                    "views": int(vs.get("viewCount", 0)),
                    "likes": int(vs.get("likeCount", 0)),
                    "comments": int(vs.get("commentCount", 0)),
                })

    return {
        "enabled": True,
        "handle": f"@{clean_handle}",
        "channelId": ch.get("id"),
        "title": ch.get("snippet", {}).get("title"),
        "totalViews": total_views,
        "subscribers": subscribers,
        "videoCount": video_count,
        "prevTotalViews": prev_views if prev_views > 0 else None,
        "prevSubscribers": prev_subs if prev_subs > 0 else None,
        "deltaViews": delta_views,
        "deltaSubscribers": delta_subs,
        "deltaHours": delta_hours,
        "recentVideos": recent_videos,
    }


def fetch_spotify(client_id: str, client_secret: str, artist_id: str) -> dict:
    basic = base64.b64encode(f"{client_id}:{client_secret}".encode("utf-8")).decode("ascii")
    tok = http_post_json(
        "https://accounts.spotify.com/api/token",
        {"grant_type": "client_credentials"},
        {
            "Authorization": f"Basic {basic}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    access_token = tok["access_token"]
    auth_headers = {"Authorization": f"Bearer {access_token}"}

    artist = http_get_json(f"https://api.spotify.com/v1/artists/{artist_id}", auth_headers)
    top_tracks_resp = http_get_json(
        f"https://api.spotify.com/v1/artists/{artist_id}/top-tracks?market=ID",
        auth_headers,
    )
    top_tracks = [
        {
            "id": t.get("id"),
            "name": t.get("name"),
            "popularity": t.get("popularity", 0),
            "album": (t.get("album") or {}).get("name"),
            "releaseDate": (t.get("album") or {}).get("release_date"),
        }
        for t in (top_tracks_resp.get("tracks") or [])[:10]
    ]

    return {
        "enabled": True,
        "artistId": artist_id,
        "name": artist.get("name"),
        "followers": int((artist.get("followers") or {}).get("total", 0)),
        "popularity": int(artist.get("popularity", 0)),
        "genres": artist.get("genres") or [],
        "topTracks": top_tracks,
    }


def load_existing() -> dict:
    if OUT_FILE.exists():
        try:
            return json.loads(OUT_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {}


def main() -> int:
    payload = load_existing()
    prev_updated_utc = payload.get("updatedAtUtc")
    now_utc = dt.datetime.now(dt.timezone.utc)
    now_wib = now_utc + dt.timedelta(hours=7)
    now_kst = now_utc + dt.timedelta(hours=9)

    yt_key = os.getenv("YOUTUBE_API_KEY", "").strip()
    yt_handle = os.getenv("YOUTUBE_CHANNEL_HANDLE", "@treasure").strip()
    if yt_key:
        try:
            payload["youtube"] = fetch_youtube(yt_key, yt_handle, payload.get("youtube"), prev_updated_utc, now_utc)
            dv = payload["youtube"].get("deltaViews")
            print(f"[YouTube] OK: {payload['youtube']['totalViews']:,} views (delta: {dv})")
        except Exception as exc:
            print(f"[YouTube] ERROR: {exc}", file=sys.stderr)
            return 1
    else:
        print("[YouTube] SKIP: YOUTUBE_API_KEY belum diset di GitHub Secrets.")

    sp_id = os.getenv("SPOTIFY_CLIENT_ID", "").strip()
    sp_secret = os.getenv("SPOTIFY_CLIENT_SECRET", "").strip()
    sp_artist = os.getenv("SPOTIFY_ARTIST_ID", "").strip()
    if sp_id and sp_secret and sp_artist:
        try:
            payload["spotify"] = fetch_spotify(sp_id, sp_secret, sp_artist)
            print(f"[Spotify] OK: {payload['spotify']['followers']:,} followers")
        except Exception as exc:
            print(f"[Spotify] ERROR: {exc}", file=sys.stderr)
    else:
        payload.setdefault("spotify", {
            "enabled": False,
            "note": "Siap diaktifkan: tambahkan SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, dan SPOTIFY_ARTIST_ID di GitHub Secrets.",
        })
        print("[Spotify] SKIP: Credentials belum diset (siap ditambah kapan saja).")

    payload["updatedAtUtc"] = now_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    payload["updatedAtWib"] = now_wib.strftime("%d %b %Y, %H:%M WIB")
    payload["updatedAtKst"] = now_kst.strftime("%d %b %Y, %H:%M KST")

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved -> {OUT_FILE}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
