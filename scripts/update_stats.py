#!/usr/bin/env python3
"""
PulseWave — Auto-Update Stats (YouTube Data API v3 + Delta Kenaikan + Spotify Ready)
Jadwal GitHub Actions: 2x sehari (12:00 KST / 10:00 WIB & 00:00 KST / 22:00 WIB).
Hanya menyimpan 3 kategori video resmi:
  - MV (Music Video)
  - PV (Dance Performance / Performance Video)
  - DP (Dance Practice)
Output disimpan ke: data/live-stats.json
"""

from __future__ import annotations

import base64
import datetime as dt
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "data" / "live-stats.json"
HISTORY_FILE = ROOT / "data" / "daily-history.json"

EXCLUDE_RE = re.compile(
    r"\b(clip|clips|teaser|making|behind|reaction|shorts?|trailer|highlight|countdown|preview|spoiler|"
    r"challenge|vlog|episode|ep\.|t-log|treasure map|commentary|recording|unboxing|interview|"
    r"stage cam|fancam|focus|relay|lyric|audio|cut|sampler|concept|visual film|mood film|"
    r"moving poster|jacket|poster|self cam|live clip|special clip|coming soon|ver\.?\s*eng|jp\s*ver)\b|#shorts",
    re.IGNORECASE,
)

MIN_FULL_DURATION_SEC = 120  # Wajib >= 2 menit agar klip pendek / Shorts tidak pernah masuk


def parse_iso_duration(iso: str | None) -> int:
    if not iso:
        return 0
    m = re.match(r"^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$", iso)
    if not m:
        return 0
    h, mi, s = (int(x or 0) for x in m.groups())
    return h * 3600 + mi * 60 + s


def classify_video(title: str) -> str | None:
    """Klasifikasikan judul video YouTube ke salah satu dari 3 kategori resmi, atau None jika di luar kategori."""
    if not title or EXCLUDE_RE.search(title):
        return None
    t = title.lower()
    if re.search(r"dance\s*practice|practice\s*video|choreography\s*video", t):
        return "DP"
    if re.search(r"dance\s*performance|performance\s*video|p/v\b|\bpv\b|performance\b", t):
        return "PV"
    if re.search(r"m/v\b|\bmv\b|music\s*video", t):
        return "MV"
    return None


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
        delta_views = (prev_yt or {}).get("deltaViews")
        delta_subs = (prev_yt or {}).get("deltaSubscribers")
        delta_hours = (prev_yt or {}).get("deltaHours")
        prev_views = (prev_yt or {}).get("prevTotalViews", prev_views)
        prev_subs = (prev_yt or {}).get("prevSubscribers", prev_subs)

    uploads_id = (ch.get("contentDetails") or {}).get("relatedPlaylists", {}).get("uploads", "")
    recent_videos = []
    if uploads_id:
        # Ambil hingga 4 halaman (200 upload terbaru) supaya tetap dapat video full di sela Shorts/clip
        video_ids = []
        page_token = ""
        for _ in range(50):
            params = {
                "part": "contentDetails",
                "playlistId": uploads_id,
                "maxResults": 50,
                "key": api_key,
            }
            if page_token:
                params["pageToken"] = page_token
            pl_data = http_get_json("https://www.googleapis.com/youtube/v3/playlistItems?" + urllib.parse.urlencode(params))
            for it in pl_data.get("items") or []:
                vid = it.get("contentDetails", {}).get("videoId")
                if vid:
                    video_ids.append(vid)
            page_token = pl_data.get("nextPageToken") or ""
            if not page_token:
                break

        for i in range(0, len(video_ids), 50):
            batch = video_ids[i:i + 50]
            if not batch:
                continue
            v_url = (
                "https://www.googleapis.com/youtube/v3/videos?"
                + urllib.parse.urlencode({
                    "part": "snippet,statistics,contentDetails",
                    "id": ",".join(batch),
                    "key": api_key,
                })
            )
            v_data = http_get_json(v_url)
            for v in v_data.get("items") or []:
                sn = v.get("snippet", {})
                title = sn.get("title", "")
                cat = classify_video(title)
                if not cat:
                    continue
                dur_sec = parse_iso_duration((v.get("contentDetails") or {}).get("duration"))
                if dur_sec and dur_sec < MIN_FULL_DURATION_SEC:
                    continue
                vs = v.get("statistics", {})
                recent_videos.append({
                    "id": v.get("id"),
                    "title": title,
                    "category": cat,
                    "durationSec": dur_sec,
                    "publishedAt": sn.get("publishedAt"),
                    "views": int(vs.get("viewCount", 0)),
                    "likes": int(vs.get("likeCount", 0)),
                    "comments": int(vs.get("commentCount", 0)),
                })
        recent_videos.sort(key=lambda x: x.get("publishedAt") or "", reverse=True)
        thumb_map = {}
        GENERIC_PARENS = {"performance video", "dance practice", "dance performance", "mv", "pv", "dp", "pf", "m/v", "p/v", "live"}
        # Urutkan views tertinggi dulu agar versi resmi utama diprioritaskan di tiap kategori
        ordered_for_map = sorted(recent_videos, key=lambda x: (x.get("views") or 0), reverse=True)
        for rv in ordered_for_map:
            t_low = (rv.get("title") or "").lower().strip()
            vid = rv.get("id")
            cat = rv.get("category") or ""
            if not vid or not t_low:
                continue
            # Simpan judul lengkap persis
            thumb_map[t_low] = vid
            if cat:
                thumb_map[f"{cat}|{t_low}"] = vid
            m_q = re.search(r"'([^']+)'", rv.get("title") or "")
            if m_q:
                q_low = m_q.group(1).lower().strip()
                if cat:
                    thumb_map.setdefault(f"{cat}|{q_low}", vid)
                core_q = re.sub(r"\([^)]*\)", "", q_low).strip()
                if core_q and cat:
                    thumb_map.setdefault(f"{cat}|{core_q}", vid)
                m_p = re.search(r"\(([^)]+)\)", q_low)
                if m_p:
                    pk = m_p.group(1).strip()
                    if pk and pk not in GENERIC_PARENS and len(pk) >= 3 and cat:
                        thumb_map.setdefault(f"{cat}|{pk}", vid)
        recent_videos = recent_videos[:12]

    return {
        "enabled": True,
        "handle": f"@{clean_handle}",
        "channelId": ch.get("id"),
        "title": ch.get("snippet", {}).get("title"),
        "avatarUrl": ((ch.get("snippet", {}).get("thumbnails") or {}).get("high") or (ch.get("snippet", {}).get("thumbnails") or {}).get("medium") or (ch.get("snippet", {}).get("thumbnails") or {}).get("default") or {}).get("url"),
        "totalViews": total_views,
        "subscribers": subscribers,
        "videoCount": video_count,
        "prevTotalViews": prev_views if prev_views > 0 else None,
        "prevSubscribers": prev_subs if prev_subs > 0 else None,
        "deltaViews": delta_views,
        "deltaSubscribers": delta_subs,
        "deltaHours": delta_hours,
        "recentVideos": recent_videos,
        "videoThumbMap": thumb_map if uploads_id else {},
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




def update_daily_history(payload: dict, now_kst: dt.datetime) -> int:
    yt = payload.get("youtube") or {}
    if not yt.get("totalViews"):
        return 0
    sp = payload.get("spotify") or {}

    history = []
    if HISTORY_FILE.exists():
        try:
            raw = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
            if isinstance(raw, list):
                history = raw
        except Exception:
            history = []

    date_key = now_kst.strftime("%Y-%m-%d")
    channel_views_api = int(yt.get("totalViews", 0))
    subs = int(yt.get("subscribers", 0))
    vid_count = int(yt.get("videoCount", 0))
    sp_followers = int(sp["followers"]) if sp.get("enabled") and sp.get("followers") is not None else None

    cur_vids = yt.get("allVideos") or yt.get("recentVideos") or []
    total_catalog_views_now = sum(int(v.get("views") or v.get("viewCount") or 0) for v in cur_vids)
    yt["totalCatalogViews"] = total_catalog_views_now
    yt["catalogViews"] = total_catalog_views_now

    prev_entry = None
    for row in reversed(history):
        if row.get("date") != date_key and row.get("totalViews"):
            prev_entry = row
            break

    new_cumulative = channel_views_api
    daily_gain = None
    gain_source = "channel"
    if prev_entry:
        prev_cum = int(prev_entry["totalViews"])
        if channel_views_api > prev_cum:
            new_cumulative = channel_views_api
            daily_gain = channel_views_api - prev_cum
        else:
            same_day_row = next((r for r in history if r.get("date") == date_key), None)
            prev_cat = int(prev_entry.get("totalCatalogViews") or 0)
            if prev_cat <= 0 and same_day_row:
                prev_cat = int(same_day_row.get("totalCatalogViews") or 0)
            catalog_delta = max(0, total_catalog_views_now - prev_cat) if prev_cat > 0 else 0
            if catalog_delta == 0:
                prev_vid_map = {
                    pv.get("id"): int(pv.get("views") or 0)
                    for pv in (prev_entry.get("videoViewsSnapshot") or [])
                    if pv.get("id")
                }
                for cv in cur_vids:
                    cid = cv.get("id") or cv.get("videoId")
                    cviews = int(cv.get("views") or cv.get("viewCount") or 0)
                    if cid and cid in prev_vid_map and cviews > prev_vid_map[cid]:
                        catalog_delta += (cviews - prev_vid_map[cid])
            if catalog_delta > 0:
                new_cumulative = prev_cum + catalog_delta
                daily_gain = catalog_delta
                gain_source = "catalog_video_sum"
            else:
                new_cumulative = prev_cum
                daily_gain = 0

    new_row = {
        "date": date_key,
        "updatedAtKst": payload.get("updatedAtKst"),
        "lastUpdated": payload.get("lastUpdated"),
        "totalViews": new_cumulative,
        "totalCatalogViews": total_catalog_views_now,
        "dailyGainViews": daily_gain,
        "gainSource": gain_source,
        "videoViewsSnapshot": [
            {"id": (v.get("id") or v.get("videoId")), "views": int(v.get("views") or v.get("viewCount") or 0)}
            for v in cur_vids
            if (v.get("id") or v.get("videoId"))
        ][:100],
        "subscribers": subs,
        "videoCount": vid_count,
        "spotifyFollowers": sp_followers,
    }

    idx = next((i for i, r in enumerate(history) if r.get("date") == date_key), None)
    if idx is not None:
        history[idx] = new_row
    else:
        history.append(new_row)

    history.sort(key=lambda r: r.get("date") or "")
    history = history[-730:]  # simpan maksimal 2 tahun terakhir
    HISTORY_FILE.write_text(json.dumps(history, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return len(history)



def fetch_official_stages(api_key: str) -> dict:
    """Ambil total views live penampilan resmi TREASURE dari Mnet K-POP, KGMA_OFFICIAL, dan SBSKPOP."""
    targets = {
        "mama26":        {"q": "#2026MAMA TREASURE", "channels": ("mnet k-pop", "mnet")},
        "kgma26":        {"q": "2026 KGMA TREASURE", "channels": ("kgma_official", "kgma", "일간스포츠")},
        "tma26":         {"q": "2026 TMA TREASURE", "channels": ("the fact", "tma", "fannstar", "kbs", "mnet")},
        "kcon26":        {"q": "KCON LA 2026 TREASURE", "channels": ("kcon", "mnet")},
        "gayo25":        {"q": "TREASURE SBS GayoDaejeon 2025", "channels": ("sbskpop", "inkigayo", "sbs")},
        "summersonic25": {"q": "SUMMER SONIC 2025 TREASURE", "channels": ("treasure", "summer sonic", "avex", "yg")},
        "mama24":        {"q": "2024 MAMA TREASURE", "channels": ("mnet k-pop", "mnet")},
        "gayo24":        {"q": "TREASURE GayoDaejeon 20241225", "channels": ("sbskpop", "inkigayo", "sbs")},
        "tma23":         {"q": "2023 TMA TREASURE", "channels": ("the fact", "tma", "fannstar", "idollive")},
        "mama22":        {"q": "2022 MAMA TREASURE", "channels": ("mnet k-pop", "mnet")},
        "gayo20":        {"q": "2020 SBS Gayo Daejeon TREASURE", "channels": ("sbskpop", "sbs", "kocowa")},
        "mama20":        {"q": "2020 MAMA TREASURE", "channels": ("mnet k-pop", "mnet")},
        "mcdc_france23": {"q": "M COUNTDOWN IN FRANCE TREASURE", "channels": ("mnet k-pop", "mnet")},
    }
    found_map = {}
    all_ids = []
    for key, cfg in targets.items():
        try:
            s_url = "https://www.googleapis.com/youtube/v3/search?" + urllib.parse.urlencode({
                "part": "snippet",
                "q": cfg["q"],
                "type": "video",
                "maxResults": 5,
                "key": api_key,
            })
            s_data = http_get_json(s_url)
            ids = []
            for it in s_data.get("items") or []:
                sn = it.get("snippet") or {}
                ch_low = (sn.get("channelTitle") or "").lower()
                title_low = (sn.get("title") or "").lower()
                if "treasure" not in title_low:
                    continue
                if any(c in ch_low for c in cfg["channels"]):
                    vid = (it.get("id") or {}).get("videoId")
                    if vid and vid not in ids:
                        ids.append(vid)
                        if vid not in all_ids:
                            all_ids.append(vid)
            found_map[key] = ids
        except Exception as exc:
            print(f"[Stages] SKIP {key}: {exc}")
            found_map[key] = []

    stats_by_id = {}
    for i in range(0, len(all_ids), 50):
        batch = all_ids[i:i + 50]
        if not batch:
            continue
        v_url = "https://www.googleapis.com/youtube/v3/videos?" + urllib.parse.urlencode({
            "part": "snippet,statistics",
            "id": ",".join(batch),
            "key": api_key,
        })
        v_data = http_get_json(v_url)
        for v in v_data.get("items") or []:
            sn = v.get("snippet") or {}
            vs = v.get("statistics") or {}
            stats_by_id[v.get("id")] = {
                "id": v.get("id"),
                "title": sn.get("title") or "",
                "channel": sn.get("channelTitle") or "",
                "views": int(vs.get("viewCount", 0)),
            }

    out = {}
    for key, ids in found_map.items():
        vids = [stats_by_id[vid] for vid in ids if vid in stats_by_id]
        vids.sort(key=lambda x: x["views"], reverse=True)
        out[key] = {
            "totalViews": sum(x["views"] for x in vids),
            "videoCount": len(vids),
            "videos": vids[:4],
        }
    return out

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
            n_vid = len(payload["youtube"].get("recentVideos") or [])
            print(f"[YouTube] OK: {payload['youtube']['totalViews']:,} views (delta: {dv}, filtered MV/PV/DP: {n_vid})")
            try:
                stages = fetch_official_stages(yt_key)
                payload["stages"] = stages
                print("[Stages] OK: " + ", ".join(f"{k}={v['totalViews']:,}" for k, v in stages.items()))
            except Exception as exc_st:
                print(f"[Stages] WARN: {exc_st}")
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
    payload["lastUpdated"] = payload["updatedAtWib"]
    payload["updatedAtKst"] = now_kst.strftime("%d %b %Y, %H:%M KST")

    # Anti-macet: sinkronkan totalViews induk kanal dengan selisih video katalog bila YouTube menahan update induk kanal
    n_hist = update_daily_history(payload, now_kst)
    try:
        _hist_rows = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        if isinstance(_hist_rows, list) and _hist_rows:
            _latest_row = _hist_rows[-1]
            _yt = payload.setdefault("youtube", {})
            _ch_api = int(_yt.get("totalViews") or 0)
            _hist_total = int(_latest_row.get("totalViews") or 0)
            if _hist_total > _ch_api:
                _yt["channelViewsRawApi"] = _ch_api
                _yt["totalViews"] = _hist_total
                _yt["gainSource"] = _latest_row.get("gainSource", "catalog_video_sum")
                print(f"[YT Anti-Macet] Induk kanal tertahan ({_ch_api:,}); totalViews diperbarui via selisih katalog -> {_hist_total:,}")
    except Exception as _exc:
        print(f"[YT Anti-Macet] SKIP sync: {_exc}", file=sys.stderr)

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved -> {OUT_FILE}")
    print(f"Saved -> {HISTORY_FILE} ({n_hist} days)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
