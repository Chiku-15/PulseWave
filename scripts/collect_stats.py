#!/usr/bin/env python3
# ============================================================
# K-POP PULSE — Kolektor data real
#
# Mode sumber (otomatis terpilih):
#   A. Dengan API key (disarankan — angka paling akurat):
#      env YOUTUBE_API_KEY          -> YouTube Data API v3
#                                      (views per video + subs &
#                                       total views kanal resmi)
#      env SPOTIFY_CLIENT_ID +
#          SPOTIFY_CLIENT_SECRET    -> Spotify Web API
#                                      (pengikut artis + playcount
#                                       lagu/album via metadata)
#   B. Tanpa API key (fallback publik, tanpa key):
#      YouTube oEmbed + Return YouTube Dislike API + halaman
#      channel. Spotify tetap kurasi manual.
#   C. kworb.net (fallback publik untuk Spotify — total & harian
#      per lagu, tanpa key) — menjamin angka Spotify tetap segar
#      walau endpoint metadata Spotify diblokir.
#
# Hasil:
#   - data/video-ids.json : peta (grup|judul|kategori) -> video ID
#   - data/stats.json     : angka total/daily/milestone terbaru
#
# Mode otomatis:
#   - Jika data/video-ids.json sudah ada, pencarian dilewati
#     (hemat waktu) kecuali opsi --full diberikan.
#   - Video katalog yang belum punya ID tetap dicari (delta).
#
# Dipakai:
#   - Lokal        : python3 scripts/collect_stats.py
#   - GitHub Actions: otomatis tiap 3 jam (.github/workflows/)
# ============================================================
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import datetime
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATS_PATH = os.path.join(ROOT, "data", "stats.json")
IDS_PATH = os.path.join(ROOT, "data", "video-ids.json")

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")

# Hanya channel resmi yang boleh menjadi sumber angka.
# Mencegah video fan-made (tutorial / mirror / re-upload)
# mengotori data.
OFFICIAL_CHANNELS = {
    "babymonster": ["babymonster", "baby monster"],
    "treasure": ["treasure"],
    "hearts2hearts": ["hearts2hearts", "hearts 2 hearts", "smtown"],
}


# ------------------------------------------------------------
# util jaringan & parsing
# ------------------------------------------------------------
def http_get(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError:
        # fallback: beberapa halaman (mis. pencarian channel)
        # kadang menolak urllib — pakai curl
        import subprocess
        r = subprocess.run(["curl", "-s", "-m", str(timeout), "-A", UA, url],
                           capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else ""


def norm(s):
    s = (s or "").lower()
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def parse_abbr(text):
    """'13.7M subscribers' -> 13700000 ; None jika gagal."""
    m = re.search(r"([\d.,]+)\s*([KMB])", text or "")
    if not m:
        return None
    val = float(m.group(1).replace(",", ""))
    suffix = m.group(2)
    if suffix == "K":
        mult = 1e3
    elif suffix == "M":
        mult = 1e6
    else:
        mult = 1e9
    return int(val * mult)


def parse_int(text):
    digits = re.sub(r"[^\d]", "", text or "")
    return int(digits) if digits else None


def song_part(title, cat):
    if cat == "pv":
        return re.sub(r"\s*Performance\s*Video\s*$", "", title, flags=re.I)
    if cat == "dp":
        return re.sub(r"\s*Dance\s*Practice\s*$", "", title, flags=re.I)
    return title


# ------------------------------------------------------------
# 1. cari & verifikasi video ID
# ------------------------------------------------------------
def extract_ids(html, limit):
    ids, seen = [], set()
    for m in re.finditer(r'"videoRenderer":\{"videoId":"([^"]+)"', html):
        vid = m.group(1)
        if vid not in seen:
            seen.add(vid)
            ids.append(vid)
        if len(ids) >= limit:
            break
    return ids


def search_ids(query):
    url = ("https://www.youtube.com/results?search_query="
           + urllib.parse.quote(query))
    try:
        return extract_ids(http_get(url, timeout=20), 12)
    except Exception as e:
        print("  search gagal:", e)
        return []


def channel_search(handle, query):
    """Pencarian di dalam channel resmi — hasil paling akurat
    untuk menemukan video resmi yang tak muncul di pencarian umum."""
    if not handle:
        return []
    url = ("https://www.youtube.com/@" + handle + "/search?query="
           + urllib.parse.quote(query))
    try:
        return extract_ids(http_get(url, timeout=20), 12)
    except Exception as e:
        print("  channel search gagal:", e)
        return []


def oembed(vid):
    url = ("https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v="
           + vid + "&format=json")
    try:
        return json.loads(http_get(url, timeout=12))
    except Exception:
        return None


def verify(group, song, cat, vid):
    """True jika oEmbed video cocok: channel resmi + judul lagu
    + kategori (MV / Performance / Dance Practice)."""
    meta = oembed(vid)
    if not meta:
        return False
    title = meta.get("title", "")
    author = meta.get("author_name", "")
    nt, na, nsong = norm(title), norm(author), norm(song)

    # 1) channel wajib resmi
    aliases = OFFICIAL_CHANNELS.get(group, [group])
    if not any(a in na for a in aliases):
        return False

    # 2) semua token judul lagu harus ada
    tokens = nsong.split()
    if not tokens or not all(t in nt for t in tokens):
        return False

    # 3) pola kategori pada judul
    if cat == "mv":
        if not (re.search(r"\bmv\b", nt) or "m v" in nt or "music video" in nt):
            return False
    elif cat == "pv":
        if "performance video" not in nt or "clip" in nt:
            return False
    elif cat == "dp":
        if not ("dance practice" in nt or "dance performance" in nt
                or "dance video" in nt):
            return False
    return True


def build_catalog(stats):
    """Katalog video dari struktur stats.json (sumber tunggal)."""
    out = []
    for gid, g in stats["groups"].items():
        for v in g.get("yt", {}).get("videos", []):
            title = v["title"]
            cat = v["cat"]
            # Kategori non-resmi (mis. "ms" music show) tidak bisa
            # diverifikasi otomatis — lewati agar tetap kurasi manual.
            if cat not in ("mv", "pv", "dp"):
                continue
            song = song_part(title, cat)
            if cat == "mv":
                q = "{0} {1} M/V".format(g["name"], song)
            elif cat == "pv":
                q = "{0} {1} Performance Video".format(g["name"], song)
            else:
                q = "{0} {1} Dance Practice".format(g["name"], song)
            out.append({"g": gid, "t": title, "c": cat, "song": song, "q": q})
    return out


def resolve_ids(catalog, stored, force, handles=None):
    """Kembalikan peta 'g|t|c' -> id. Cari hanya yang belum ada.
    Strategi: pencarian dalam channel resmi dulu, lalu umum."""
    handles = handles or {}
    idmap = dict(stored)
    found, missed = 0, 0
    for item in catalog:
        key = "{0}|{1}|{2}".format(item["g"], item["t"], item["c"])
        if key in idmap and not force:
            continue
        chq = item["song"] + {
            "mv": " M/V", "pv": " PERFORMANCE VIDEO",
            "dp": " DANCE PRACTICE VIDEO"}.get(item["c"], " M/V")
        print("cari:", item["q"])
        cand = channel_search(handles.get(item["g"], ""), chq)
        if not cand:
            cand = search_ids(item["q"])
        ok = None
        for vid in cand:
            if verify(item["g"], item["song"], item["c"], vid):
                ok = vid
                break
            time.sleep(0.15)
        if ok:
            idmap[key] = ok
            found += 1
            print("  -> terverifikasi:", ok)
        else:
            missed += 1
            print("  -> tidak ditemukan (dibiarkan kurasi)")
        time.sleep(0.35)
    print("ID baru:", found, "| gagal:", missed)
    return idmap


# ------------------------------------------------------------
# 2. views real-time per video (Return YouTube Dislike API)
# ------------------------------------------------------------
def fetch_views(idmap):
    views = {}
    for key, vid in idmap.items():
        try:
            d = json.loads(http_get(
                "https://returnyoutubedislikeapi.com/votes?videoId=" + vid,
                timeout=15))
            if d and not d.get("deleted") and d.get("viewCount"):
                views[key] = int(d["viewCount"])
        except Exception:
            pass
        time.sleep(0.25)
    print("views terkumpul:", len(views), "/", len(idmap))
    return views


# ------------------------------------------------------------
# 3. statistik level channel (halaman about YouTube)
# ------------------------------------------------------------
def fetch_channels(stats):
    out = {}
    for gid, g in stats["groups"].items():
        handle = g.get("yt", {}).get("handle", "").lstrip("@")
        if not handle:
            continue
        url = "https://www.youtube.com/@{0}/about".format(handle)
        try:
            html = http_get(url, timeout=25)
            # subscriberCountText & viewCountText bersebelahan pada
            # header channel — dipakai berpasangan agar tidak salah
            # menangkap viewCountText video lain di halaman.
            m = re.search(
                r'"subscriberCountText":"([^"]+)"(?:,"viewCountText":"([^"]+)")?',
                html)
            subs = parse_abbr(m.group(1)) if m else None
            total = parse_int(m.group(2)) if (m and m.group(2)) else None
            if subs:
                out.setdefault(gid, {})["subs"] = subs
            if total:
                out.setdefault(gid, {})["totalViews"] = total
            print("channel", handle, "->", out.get(gid))
        except Exception as e:
            print("channel", handle, "gagal:", e)
        time.sleep(0.5)
    return out


# ------------------------------------------------------------
# 2b. views per video via YouTube Data API v3 (jika ada key)
# ------------------------------------------------------------
def yt_api_get(url, key, timeout=15):
    sep = "&" if "?" in url else "?"
    return json.loads(http_get(url + sep + "key=" + key, timeout=timeout))


def fetch_views_api(idmap, key):
    """views via videos.list — 50 video per permintaan."""
    views = {}
    items = list(idmap.items())
    for i in range(0, len(items), 50):
        chunk = items[i:i + 50]
        ids = ",".join(v for _, v in chunk)
        try:
            d = yt_api_get(
                "https://www.googleapis.com/youtube/v3/videos"
                "?part=statistics,snippet&id=" + ids, key, timeout=20)
            byid = {it["id"]: it for it in d.get("items", [])}
            for k, vid in chunk:
                st = byid.get(vid, {}).get("statistics", {})
                vc = st.get("viewCount")
                if vc:
                    views[k] = int(vc)
        except Exception as e:
            print("  videos.list gagal:", e)
        time.sleep(0.3)
    print("views terkumpul (API):", len(views), "/", len(idmap))
    return views


# ------------------------------------------------------------
# 3b. statistik kanal via YouTube Data API v3 (jika ada key)
# ------------------------------------------------------------
def fetch_channels_api(handles, key):
    out = {}
    for gid, handle in handles.items():
        if not handle:
            continue
        try:
            d = yt_api_get(
                "https://www.googleapis.com/youtube/v3/channels"
                "?part=statistics&forHandle=" + handle, key, timeout=20)
            items = d.get("items", [])
            if items:
                st = items[0].get("statistics", {})
                if st.get("subscriberCount"):
                    out.setdefault(gid, {})["subs"] = int(st["subscriberCount"])
                if st.get("viewCount"):
                    out.setdefault(gid, {})["totalViews"] = int(st["viewCount"])
            print("channel(API)", handle, "->", out.get(gid))
        except Exception as e:
            print("channel(API)", handle, "gagal:", e)
        time.sleep(0.3)
    return out


# ------------------------------------------------------------
# 3c. Spotify Web API (client credentials) — followers artis +
#     playcount lagu/album via endpoint metadata (best-effort)
# ------------------------------------------------------------
B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def b62_to_hex(tid):
    n = 0
    for ch in str(tid):
        idx = B62.find(ch)
        if idx < 0:
            return None
        n = n * 62 + idx
    return "%032x" % n


def spotify_token(cid, sec):
    import base64
    req = urllib.request.Request(
        "https://accounts.spotify.com/api/token",
        data=urllib.parse.urlencode({"grant_type": "client_credentials"}).encode(),
        headers={
            "Authorization": "Basic " + base64.b64encode((cid + ":" + sec).encode()).decode(),
            "Content-Type": "application/x-www-form-urlencoded",
        })
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode()).get("access_token")


def sp_get(url, tok, timeout=15):
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + tok})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def sp_playcount(track_id, tok):
    """Playcount via endpoint metadata internal (unofficial,
    best-effort — None bila gagal)."""
    hexid = b62_to_hex(track_id)
    if not hexid:
        return None
    try:
        d = sp_get("https://spclient.wg.spotify.com/metadata/4/track/"
                   + hexid + "?market=US", tok, timeout=12)
        pc = d.get("playcount")
        return int(pc) if pc else None
    except Exception:
        return None


def norm_title(s):
    s = (s or "").lower()
    s = re.sub(r"\s*\((m\s*/\s*v|mv|music video|performance video)\)\s*$", "", s)
    return re.sub(r"\s+", " ", s).strip()


def fetch_spotify(stats, cid, sec):
    """Kembalikan (song_updates, album_updates, artist_followers).
    song_updates: (gid, judul lagu) -> playcount
    album_updates: (gid, nama album) -> playcount gabungan
    artist_followers: gid -> followers.total"""
    tok = spotify_token(cid, sec)
    songs, albums, followers = {}, {}, {}
    for gid, g in stats["groups"].items():
        name = g.get("name", "")
        # 1) cari artis
        try:
            d = sp_get("https://api.spotify.com/v1/search?q="
                       + urllib.parse.quote(name) + "&type=artist&limit=1", tok)
            items = d.get("artists", {}).get("items", [])
            if not items:
                continue
            aid = items[0]["id"]
            fol = items[0].get("followers", {}).get("total")
            if fol:
                followers[gid] = fol
        except Exception as e:
            print("  spotify search gagal:", name, e)
            continue
        time.sleep(0.3)

        # 2) top tracks artis -> playcount per lagu katalog
        try:
            d = sp_get("https://api.spotify.com/v1/artists/" + aid
                       + "/top-tracks?market=US", tok)
            tracks = d.get("tracks", [])
            known = {norm_title(s["title"]): s["title"]
                     for s in g.get("spotify", {}).get("songs", [])}
            for t in tracks:
                nt = norm_title(t.get("name", ""))
                if nt in known:
                    pc = sp_playcount(t["id"], tok)
                    if pc:
                        songs[(gid, known[nt])] = pc
                time.sleep(0.15)
        except Exception as e:
            print("  spotify top-tracks gagal:", name, e)
        time.sleep(0.3)

        # 3) album artis -> playcount gabungan per album
        try:
            d = sp_get("https://api.spotify.com/v1/artists/" + aid
                       + "/albums?include_groups=album,single&limit=50&market=US", tok)
            known_alb = {norm_title(a["name"]): a["name"]
                         for a in g.get("spotify", {}).get("albums", [])}
            for alb in d.get("items", []):
                na = norm_title(alb.get("name", ""))
                if na not in known_alb:
                    continue
                det = sp_get("https://api.spotify.com/v1/albums/" + alb["id"]
                             + "?market=US", tok)
                total = 0
                for t in det.get("tracks", {}).get("items", []):
                    pc = sp_playcount(t["id"], tok)
                    if pc:
                        total += pc
                        if t.get("name") and norm_title(t["name"]) in known:
                            songs.setdefault((gid, known[norm_title(t["name"])]), pc)
                    time.sleep(0.15)
                if total:
                    albums[(gid, known_alb[na])] = total
        except Exception as e:
            print("  spotify albums gagal:", name, e)
        time.sleep(0.3)
    print("spotify: lagu", len(songs), "· album", len(albums), "· artis", len(followers))
    return songs, albums, followers


# ------------------------------------------------------------
# 3b. sumber publik kworb.net (tanpa key — total & harian per lagu)
# ------------------------------------------------------------
KWORB_ARTISTS = {
    "babymonster": ("BABYMONSTER", "1SIocsqdEefUTE6XKGUiVS"),
    "treasure": ("TREASURE", "3KonOYiLsU53m4yT7gNotP"),
    "hearts2hearts": ("HEARTS2HEARTS", "1ZLU77nRzQIaP23mVSYpCQ"),
}


def kworb_artist_id(name):
    """Cari ID artis di halaman artists.html kworb (fallback: ID bawaan)."""
    known = KWORB_ARTISTS.get(name.lower())
    try:
        html = http_get("https://kworb.net/spotify/artists.html", timeout=25)
        m = re.search(r'href="/spotify/artist/([A-Za-z0-9]+)_songs\.html">\s*' + re.escape(known[0] if known else name) + r'\s*<', html)
        if m:
            return m.group(1)
    except Exception:
        pass
    return known[1] if known else None


def fetch_kworb(stats):
    """Ambil total & streaming harian per lagu + total artis dari kworb.
    Kembalikan (kw_songs, kw_artists):
      kw_songs: (gid, judul) -> (total, daily)
      kw_artists: gid -> (total_seluruh_lagu, daily_seluruh_lagu)"""
    kw_songs, kw_artists = {}, {}
    for gid, g in stats["groups"].items():
        known = KWORB_ARTISTS.get(gid)
        if not known:
            continue
        aid = kworb_artist_id(gid)
        if not aid:
            continue
        try:
            html = http_get("https://kworb.net/spotify/artist/" + aid + "_songs.html", timeout=25)
        except Exception as e:
            print("  kworb gagal:", gid, e)
            continue
        artist_total = artist_daily = None
        for row in re.findall(r"<tr>.*?</tr>", html, re.S):
            cells = [re.sub(r"<[^>]+>", "", c).strip()
                     for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)]
            if not cells:
                continue
            if cells[0] in ("Streams", "Daily", "Tracks") and len(cells) >= 2:
                try:
                    val = int(cells[1].replace(",", ""))
                except Exception:
                    continue
                if cells[0] == "Streams":
                    artist_total = val
                elif cells[0] == "Daily":
                    artist_daily = val
                continue
            if len(cells) >= 3:
                title = re.sub(r"\s*\([^)]*\)\s*$", "", cells[0]).strip()
                if not title:
                    title = cells[0].strip()
                try:
                    tot = int(cells[1].replace(",", ""))
                    day = int(cells[2].replace(",", ""))
                except Exception:
                    continue
                # cocokkan ke judul lagu katalog (normalisasi longgar)
                for s in g.get("spotify", {}).get("songs", []):
                    if norm_title(s["title"]) == norm_title(title):
                        kw_songs[(gid, s["title"])] = (tot, day)
                        break
        if artist_total:
            kw_artists[gid] = (artist_total, artist_daily or 0)
        print("  kworb:", gid, "->", len([1 for k in kw_songs if k[0] == gid]), "lagu cocok")
    return kw_songs, kw_artists


# ------------------------------------------------------------
# 4. tulis hasil ke stats.json
# ------------------------------------------------------------
def find_total(stats, gid, song, cat):
    g = stats["groups"].get(gid)
    if not g:
        return None, None
    for v in g.get("yt", {}).get("videos", []):
        if v["cat"] == cat and song_part(v["title"], v["cat"]).lower() == song.lower():
            return v.get("total"), v.get("daily")
    return None, None


CAT_ALIAS = {"mv": "mv", "performance video": "pv", "dance practice": "dp"}


def update_stats(stats, idmap, views, channels, sp_songs=None, sp_albums=None, sp_followers=None,
                 kw_songs=None, kw_artists=None):
    now = datetime.datetime.now(datetime.timezone.utc)
    ts = now.strftime("%Y-%m-%dT%H:%M:00Z")
    today = now.strftime("%d %b %Y").lstrip("0")

    meta = stats.setdefault("meta", {})
    prev = meta.get("prev") or {}
    prev_ts = meta.get("prevTs")
    hours = 0.0
    if prev_ts:
        try:
            dt = (datetime.datetime.strptime(ts, "%Y-%m-%dT%H:%M:00Z")
                  - datetime.datetime.strptime(prev_ts, "%Y-%m-%dT%H:%M:00Z"))
            hours = dt.total_seconds() / 3600.0
        except Exception:
            pass
    daily_ok = hours >= 2.0

    # --- per video: total + daily dari selisih antar-run ---
    # Batas kewajaran: pelindung dari video fan yang lolos
    # verifikasi. Verifikasi channel resmi sudah ketat, jadi batas
    # ini cukup longgar (koreksi kurasi yang meleset tetap lolos).
    LO, HI = 0.05, 8.0
    changed = 0
    for gid, g in stats["groups"].items():
        for v in g.get("yt", {}).get("videos", []):
            key = "{0}|{1}|{2}".format(gid, v["title"], v["cat"])
            nv = views.get(key)
            if not nv or nv <= 0:
                continue
            old_total = v.get("total", 0)
            if old_total and not (old_total * LO <= nv <= old_total * HI):
                print("  jangkauan aneh", key, old_total, "->", nv, "— dilewati")
                continue
            v["total"] = nv
            v["id"] = idmap.get(key, v.get("id"))
            old = prev.get(key)
            if daily_ok and old and nv > old:
                v["daily"] = int(round((nv - old) / hours * 24))
            changed += 1

    # --- spotify: playcount lagu & album via Web API ---
    # kworb dipakai lebih dulu (sumber publik, tanpa key); nilai dari
    # Spotify Web API menimpa bila tersedia. Batas kewajaran lebih
    # longgar karena sumber sudah terverifikasi per artis.
    LO_SP, HI_SP = 0.02, 30.0
    sp_changed = 0
    for gid, g in stats["groups"].items():
        for s in g.get("spotify", {}).get("songs", []):
            kw = (kw_songs or {}).get((gid, s["title"]))
            if kw and kw[0] > 0:
                old_total = s.get("total", 0)
                if not old_total or old_total * LO_SP <= kw[0] <= old_total * HI_SP:
                    s["total"] = kw[0]
                    s["daily"] = kw[1]
                    prev["sp|" + gid + "|" + s["title"]] = kw[0]
                    sp_changed += 1
            key = "sp|" + gid + "|" + s["title"]
            nv = (sp_songs or {}).get((gid, s["title"]))
            if not nv or nv <= 0:
                continue
            old_total = s.get("total", 0)
            if old_total and not (old_total * LO_SP <= nv <= old_total * HI_SP):
                continue
            s["total"] = nv
            old = prev.get(key)
            if daily_ok and old and nv > old:
                s["daily"] = int(round((nv - old) / hours * 24))
            sp_changed += 1
        for a in g.get("spotify", {}).get("albums", []):
            key = "spa|" + gid + "|" + a["name"]
            nv = (sp_albums or {}).get((gid, a["name"]))
            if not nv or nv <= 0:
                continue
            old_total = a.get("total", 0)
            if old_total and not (old_total * LO <= nv <= old_total * HI):
                continue
            a["total"] = nv
            old = prev.get(key)
            if daily_ok and old and nv > old:
                a["daily"] = int(round((nv - old) / hours * 24))
            sp_changed += 1
        fol = (sp_followers or {}).get(gid)
        if fol:
            sp_obj = g.get("spotify", {})
            old_fol = (sp_obj.get("followers", {}) or {}).get("value") or 0
            if not old_fol or old_fol * 0.5 <= fol <= old_fol * 2:
                sp_obj["followers"] = {"value": fol, "note": "Spotify Web API · real-time"}
                g.setdefault("stats", {})["spotifyFollowers"] = {
                    "value": fol, "note": "Pengikut artis di Spotify · API"
                }
        # total artis (seluruh lagu) dari kworb
        kwa = (kw_artists or {}).get(gid)
        if kwa and kwa[0] > 0:
            today_id = now.strftime("%d %b %Y").lstrip("0")
            g["spotify"]["totalStreams"] = {
                "value": kwa[0],
                "dailyNote": "+{0} · {1} (kworb)".format(format(kwa[1], ",").replace(",", "."), today_id),
                "kworbDaily": kwa[1],
            }
            g.setdefault("stats", {})["spotifyStreams"] = {
                "value": kwa[0],
                "note": "kworb — " + today_id + " · seluruh lagu",
            }
            sp_changed += 1
    if sp_changed:
        print("spotify diperbarui:", sp_changed)

    # --- milestone berbasis views ---
    # chase = kejar-kejaran views (selalu berbasis views);
    # goal hanya views bila unit == "views" (spotify pakai streaming)
    for gid, g in stats["groups"].items():
        for m in g.get("yt", {}).get("milestones", []):
            mtype = m.get("type")
            if mtype == "goal" and m.get("unit") != "views":
                continue
            if m.get("type") == "goal":
                parts = m["title"].rsplit(" (", 1)
                if len(parts) == 2:
                    song, cat = parts[0], CAT_ALIAS.get(
                        parts[1].rstrip(")").lower(), parts[1].rstrip(")").lower())
                    tot, day = find_total(stats, gid, song, cat)
                    if tot:
                        m["cur"] = tot
                        if day:
                            m["daily"] = day
            elif m.get("type") == "chase":
                for side in ("chaser", "chased"):
                    parts = m[side].rsplit(" (", 1)
                    if len(parts) == 2:
                        song, cat = parts[0], CAT_ALIAS.get(
                            parts[1].rstrip(")").lower(), parts[1].rstrip(")").lower())
                        tot, day = find_total(stats, gid, song, cat)
                        if tot:
                            m[side + "Views"] = tot
                            if day:
                                m[side + "Daily"] = day

    # --- beranda trend (3 MV utama) ---
    headline = [("babymonster", "DRIP", "mv"),
                ("treasure", "SHOCK", "mv"),
                ("hearts2hearts", "ICONIC HEART", "mv")]
    for i, (gid, song, cat) in enumerate(headline):
        trend = stats.get("beranda", {}).get("trend", [])
        if i < len(trend):
            tot, _ = find_total(stats, gid, song, cat)
            if tot:
                trend[i]["views"] = tot

    # --- level channel ---
    for gid, ch in channels.items():
        g = stats["groups"].get(gid)
        if not g:
            continue
        old_subs = g.get("yt", {}).get("subs", {}).get("value") or 0
        old_tv = g.get("yt", {}).get("totalViews", {}).get("value") or 0
        if ch.get("subs") and (not old_subs or old_subs * 0.3 <= ch["subs"] <= old_subs * 3):
            subs = ch["subs"]
            g["yt"]["subs"] = {"value": subs, "note": "YouTube kanal resmi · real-time"}
            g["stats"]["ytSubs"] = {
                "value": subs,
                "note": "{0} jt subscriber YouTube".format(
                    ("%.2f" % round(subs / 1e6, 2)).rstrip("0").rstrip(".").replace(".", ","))
            }
        if ch.get("totalViews") and (not old_tv or old_tv * 0.3 <= ch["totalViews"] <= old_tv * 3):
            tv = ch["totalViews"]
            g["yt"]["totalViews"] = {"value": tv, "note": "YouTube kanal resmi · " + today}
            g["stats"]["ytViews"] = {"value": tv, "note": "Akumulasi kanal · real-time"}

    # --- meta & penanda waktu ---
    meta["prevTs"] = ts
    meta["prev"] = dict(views)
    stats["generatedAt"] = ts
    stats["updated"] = now.strftime("%d %b %Y, %H:%M UTC")

    print("video diperbarui:", changed)
    return stats


# ------------------------------------------------------------
def main():
    force = "--full" in sys.argv
    yt_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    sp_cid = os.environ.get("SPOTIFY_CLIENT_ID", "").strip()
    sp_sec = os.environ.get("SPOTIFY_CLIENT_SECRET", "").strip()

    with open(STATS_PATH) as f:
        stats = json.load(f)

    stored = {}
    if os.path.exists(IDS_PATH):
        try:
            with open(IDS_PATH) as f:
                stored = {v["g"] + "|" + v["t"] + "|" + v["c"]: v["id"]
                          for v in json.load(f).get("videos", [])}
        except Exception:
            stored = {}

    catalog = build_catalog(stats)
    handles = {gid: g.get("yt", {}).get("handle", "").lstrip("@")
               for gid, g in stats["groups"].items()}
    idmap = resolve_ids(catalog, stored, force, handles)

    if yt_key:
        print("Mode YouTube Data API v3 (key terpasang)")
        views = fetch_views_api(idmap, yt_key)
        if not views:  # API gagal total -> fallback publik
            views = fetch_views(idmap)
        channels = fetch_channels_api(handles, yt_key)
    else:
        print("Mode publik tanpa key (pasang YOUTUBE_API_KEY untuk angka resmi)")
        views = fetch_views(idmap)
        channels = fetch_channels(stats)

    sp_songs, sp_albums, sp_followers = {}, {}, {}
    if sp_cid and sp_sec:
        try:
            print("Mode Spotify Web API (client terpasang)")
            sp_songs, sp_albums, sp_followers = fetch_spotify(stats, sp_cid, sp_sec)
        except Exception as e:
            print("Spotify API gagal (angka kurasi dipakai):", e)
    else:
        print("Spotify: tanpa client — kworb.net dipakai (pasang SPOTIFY_CLIENT_ID/SECRET utk playcount API)")

    # kworb.net: sumber publik per-lagu + total artis (tanpa key)
    kw_songs, kw_artists = {}, {}
    try:
        print("Mode kworb.net (Spotify total & harian)")
        kw_songs, kw_artists = fetch_kworb(stats)
    except Exception as e:
        print("kworb gagal (angka kurasi dipakai):", e)

    stats = update_stats(stats, idmap, views, channels, sp_songs, sp_albums, sp_followers,
                         kw_songs=kw_songs, kw_artists=kw_artists)

    with open(IDS_PATH, "w") as f:
        json.dump({
            "generatedAt": stats["generatedAt"],
            "videos": [{"g": k.split("|")[0], "t": k.split("|")[1],
                        "c": k.split("|")[2], "id": vid}
                       for k, vid in sorted(idmap.items())]
        }, f, ensure_ascii=False, indent=2)
        f.write("\n")

    with open(STATS_PATH, "w") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print("selesai — stats.json & video-ids.json ditulis")


if __name__ == "__main__":
    main()
