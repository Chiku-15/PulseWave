import fs from "node:fs";
import path from "node:path";

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = process.env.RAPIDAPI_SPOTIFY_HOST || "spotify-statistics-and-stream-count.p.rapidapi.com";
const FULL_SYNC = process.env.RAPIDAPI_FULL_SYNC === "true" || new Date().getUTCDay() === 0;

const INDEX_PATH = path.resolve("data/sp/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function normTitle(s) {
  return String(s || "")
    .normalize("NFKC")
    .replace(/￦/g, "w")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, "");
}

function parseIntClean(str) {
  const n = Number(String(str || "").replace(/[^0-9]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function decodeHtml(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

// =====================================================================
// LAYER 1: KWORB.NET (100% Gratis, tanpa API key & tanpa kuota)
// =====================================================================
let kworbArtistMap = null;
async function getKworbArtistId(name) {
  if (!kworbArtistMap) {
    kworbArtistMap = new Map();
    try {
      const res = await fetch("https://kworb.net/spotify/artists.html", {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      if (res.ok) {
        const html = await res.text();
        // Matches both artist/<id>_songs.html and artist/<id>.html (with or without /spotify/ prefix)
        const re = /href="(?:\/spotify\/)?artist\/([A-Za-z0-9]+)(?:_songs)?\.html"[^>]*>([^<]+)<\/a>/g;
        let m;
        while ((m = re.exec(html)) !== null) {
          const nm = decodeHtml(m[2]).toUpperCase();
          if (!kworbArtistMap.has(nm)) kworbArtistMap.set(nm, m[1]);
        }
      }
    } catch {}
  }
  return kworbArtistMap.get(name.toUpperCase()) || null;
}

async function fetchKworbSongs(spotifyId) {
  if (!spotifyId) return [];
  const urls = [
    `https://kworb.net/spotify/artist/${encodeURIComponent(spotifyId)}_songs.html`,
    `https://kworb.net/spotify/artist/${encodeURIComponent(spotifyId)}.html`
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      if (!res.ok) continue;
      const html = await res.text();
      const rows = [];
      const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
      let m;
      while ((m = trRe.exec(html)) !== null) {
        const rowHtml = m[1];
        const linkMatch = rowHtml.match(/href="https?:\/\/open\.spotify\.com\/track\/([A-Za-z0-9]+)"[^>]*>([^<]+)<\/a>/i);
        if (!linkMatch) continue;
        const tds = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => x[1].replace(/<[^>]+>/g, "").trim());
        if (tds.length < 2) continue;
        const streams = parseIntClean(tds[1]);
        const dayDelta = tds.length >= 3 ? parseIntClean(tds[2]) : 0;
        if (streams > 0) {
          rows.push({ trackId: linkMatch[1], title: decodeHtml(linkMatch[2]), streams, dayDelta });
        }
      }
      if (rows.length > 0) return rows;
    } catch {}
  }
  return [];
}

// =====================================================================
// LAYER 2: SPOTIFY PUBLIC EMBED / ARTIST PAGE (100% Gratis, tanpa API key)
// =====================================================================
async function fetchSpotifyPublicEmbed(spotifyId) {
  if (!spotifyId) return null;
  const out = { monthlyListeners: 0, followers: 0, topTracks: [] };
  try {
    const res = await fetch(`https://open.spotify.com/embed/artist/${encodeURIComponent(spotifyId)}`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
    });
    if (res.ok) {
      const html = await res.text();
      const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (m) {
        const json = JSON.parse(m[1]);
        const state = json?.props?.pageProps?.state || {};
        const entity = state?.data?.entity || {};
        const anonToken = state?.settings?.session?.accessToken || "";
        if (entity.monthlyListeners) out.monthlyListeners = Number(entity.monthlyListeners);
        if (entity.followers) out.followers = Number(entity.followers);
        for (const tr of entity.trackList || []) {
          const tid = tr.uri ? String(tr.uri).split(":").pop() : (tr.id || "");
          const sc = Number(tr.playCount || tr.playcount || 0);
          if (tid && tr.title && sc > 0) {
            out.topTracks.push({ trackId: tid, title: tr.title, streams: sc });
          }
        }
        if (anonToken) {
          try {
            const pfRes = await fetch("https://api-partner.spotify.com/pathfinder/v1/query?operationName=queryArtistOverview&variables=" +
              encodeURIComponent(JSON.stringify({ uri: `spotify:artist:${spotifyId}`, locale: "", includePrerelease: false })) +
              "&extensions=" + encodeURIComponent(JSON.stringify({ persistedQuery: { version: 1, sha256Hash: "35648a112beb1794e39ab931365f6ae4a8d45e65396d641eeda94e4003d41497" } })), {
              headers: { Authorization: `Bearer ${anonToken}`, "User-Agent": "Mozilla/5.0" }
            });
            if (pfRes.ok) {
              const pf = await pfRes.json();
              const a = pf?.data?.artistUnion || {};
              if (a.stats?.monthlyListeners) out.monthlyListeners = Number(a.stats.monthlyListeners);
              if (a.stats?.followers) out.followers = Number(a.stats.followers);
              const tt = a.discography?.topTracks?.items || [];
              if (tt.length) {
                out.topTracks = tt.map((x) => ({
                  trackId: x.track?.id || "",
                  title: x.track?.name || "",
                  album: x.track?.albumOfTrack?.name || "",
                  streams: Number(x.track?.playcount || 0)
                })).filter((x) => x.trackId && x.streams > 0);
              }
            }
          } catch {}
        }
      }
    }
  } catch {}

  // Fallback: public artist page meta description for monthlyListeners
  if (out.monthlyListeners === 0) {
    try {
      const pRes = await fetch(`https://open.spotify.com/artist/${encodeURIComponent(spotifyId)}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      if (pRes.ok) {
        const pHtml = await pRes.text();
        const ml = pHtml.match(/([\d,.]+)\s*(M|K)?\s*monthly listeners/i);
        if (ml) {
          let num = Number(ml[1].replace(/,/g, ""));
          if (ml[2] && ml[2].toUpperCase() === "M") num *= 1e6;
          else if (ml[2] && ml[2].toUpperCase() === "K") num *= 1e3;
          if (num > 0) out.monthlyListeners = Math.round(num);
        }
      }
    } catch {}
  }

  return out;
}

// =====================================================================
// LAYER 3: RAPIDAPI (Mode Hemat Kuota — fallback & weekly full album sync)
// =====================================================================
async function rapidGet(url) {
  if (!RAPIDAPI_KEY) return null;
  await sleep(350);
  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": RAPIDAPI_KEY, "x-rapidapi-host": RAPIDAPI_HOST }
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

let workingSearchFn = null;
async function rapidSearchArtist(name) {
  const fns = workingSearchFn ? [workingSearchFn] : [
    (q) => `https://${RAPIDAPI_HOST}/search?q=${encodeURIComponent(q)}`,
    (q) => `https://${RAPIDAPI_HOST}/search?query=${encodeURIComponent(q)}`,
    (q) => `https://${RAPIDAPI_HOST}/search/${encodeURIComponent(q)}`
  ];
  for (const fn of fns) {
    const data = await rapidGet(fn(name));
    const items = data?.artists?.items || data?.data?.artists?.items || data?.artists || [];
    if (Array.isArray(items) && items.length) {
      workingSearchFn = fn;
      const mapped = items.map((x) => {
        const d = x.data || x;
        const id = d.id || (d.uri ? String(d.uri).split(":").pop() : "");
        const nm = d.name || d.profile?.name || "";
        return { id, name: nm };
      }).filter((x) => x.id);
      if (mapped.length) {
        return mapped.find((a) => a.name.toLowerCase() === name.toLowerCase()) || mapped[0];
      }
    }
  }
  return null;
}

let workingArtistFn = null;
async function rapidArtistStats(artistId) {
  const fns = workingArtistFn ? [workingArtistFn] : [
    (id) => `https://${RAPIDAPI_HOST}/artist/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/artists/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/artist/${encodeURIComponent(id)}/stats`,
    (id) => `https://${RAPIDAPI_HOST}/artists/${encodeURIComponent(id)}/stats`
  ];
  for (const fn of fns) {
    const data = await rapidGet(fn(artistId));
    if (data && (data.id || data.name || data.monthlyListeners || data.followers || data.topTracks || data.data)) {
      workingArtistFn = fn;
      return data.data || data;
    }
  }
  return null;
}

async function getSpotifyToken() {
  if (!CLIENT_ID || !CLIENT_SECRET) return null;
  try {
    const creds = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { Authorization: `Basic ${creds}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials"
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.access_token || null;
  } catch {
    return null;
  }
}

function mergeTrack(seenTrack, byNorm, { trackId, title, album, type, releasedAt, realStreams, explicitDelta }) {
  const tid = trackId || title;
  if (!tid) return;
  const key = normTitle(title);
  const prev = seenTrack.get(tid) || (key ? byNorm.get(key) : null);
  const prevStreams = Number(prev?.streams || 0);
  const streams = realStreams > 0 ? realStreams : prevStreams;
  const dayDelta = explicitDelta > 0
    ? explicitDelta
    : ((realStreams > 0 && prevStreams > 0) ? Math.max(0, realStreams - prevStreams) : Number(prev?.dayDelta || 0));

  const row = {
    trackId: prev?.trackId || tid,
    title: title || prev?.title || "",
    album: album || prev?.album || "",
    type: type || prev?.type || "single",
    releasedAt: releasedAt || prev?.releasedAt || "",
    streams,
    dayDelta
  };
  seenTrack.set(row.trackId, row);
  if (key) byNorm.set(key, row);
}

async function main() {
  const token = await getSpotifyToken();
  let useOfficial = Boolean(token);
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  for (const [name, meta] of Object.entries(indexData.artists || {})) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const seenTrack = new Map();
    const byNorm = new Map();
    for (const r of doc.releases || []) {
      seenTrack.set(r.trackId, r);
      const nt = normTitle(r.title);
      if (nt) byNorm.set(nt, r);
    }

    if (!doc.spotifyId) {
      const kId = await getKworbArtistId(name);
      if (kId) doc.spotifyId = kId;
      else if (RAPIDAPI_KEY) {
        const found = await rapidSearchArtist(name);
        if (found?.id) doc.spotifyId = found.id;
      }
    }

    let kworbCount = 0;
    let embedCount = 0;
    let rapidCount = 0;

    if (doc.spotifyId) {
      const kRows = await fetchKworbSongs(doc.spotifyId);
      kworbCount = kRows.length;
      for (const kr of kRows) {
        mergeTrack(seenTrack, byNorm, {
          trackId: kr.trackId,
          title: kr.title,
          realStreams: kr.streams,
          explicitDelta: kr.dayDelta
        });
      }

      const emb = await fetchSpotifyPublicEmbed(doc.spotifyId);
      if (emb) {
        if (emb.followers > 0) doc.followers = emb.followers;
        if (emb.monthlyListeners > 0) doc.monthlyListeners = emb.monthlyListeners;
        embedCount = (emb.topTracks || []).length;
        for (const tr of emb.topTracks || []) {
          mergeTrack(seenTrack, byNorm, {
            trackId: tr.trackId,
            title: tr.title,
            album: tr.album,
            realStreams: tr.streams
          });
        }
      }

      const needsRapid = RAPIDAPI_KEY && (doc.monthlyListeners === 0 || (kworbCount === 0 && embedCount === 0) || FULL_SYNC);
      if (needsRapid) {
        const aStats = await rapidArtistStats(doc.spotifyId);
        if (aStats) {
          if (aStats.followers || aStats.followerCount || aStats.stats?.followers) {
            doc.followers = Number(aStats.followers?.total || aStats.followers || aStats.followerCount || aStats.stats?.followers || doc.followers || 0);
          }
          if (aStats.monthlyListeners || aStats.stats?.monthlyListeners) {
            doc.monthlyListeners = Number(aStats.monthlyListeners || aStats.stats?.monthlyListeners);
          }
          const tt = aStats.topTracks || aStats.top_tracks || aStats.discography?.topTracks?.items || [];
          for (const rawTr of Array.isArray(tt) ? tt : []) {
            const tr = rawTr.track || rawTr;
            const sc = Number(tr.streamCount || tr.playcount || tr.streams || 0);
            if (sc > 0) rapidCount++;
            mergeTrack(seenTrack, byNorm, {
              trackId: tr.id || tr.trackId || tr.name,
              title: tr.name || tr.title || "",
              album: tr.album?.name || tr.albumOfTrack?.name || "",
              type: tr.album?.type || "",
              releasedAt: (tr.album?.releaseDate || "").slice(0, 10),
              realStreams: sc
            });
          }
          if (FULL_SYNC || seenTrack.size === 0) {
            const albUrls = [
              `https://${RAPIDAPI_HOST}/artist/${encodeURIComponent(doc.spotifyId)}/albums`,
              `https://${RAPIDAPI_HOST}/artists/${encodeURIComponent(doc.spotifyId)}/albums`,
              `https://${RAPIDAPI_HOST}/artist/${encodeURIComponent(doc.spotifyId)}/discography`
            ];
            for (const aUrl of albUrls) {
              const albData = await rapidGet(aUrl);
              const albList = albData?.items || albData?.albums?.items || albData?.albums || [];
              if (Array.isArray(albList) && albList.length) {
                for (const alb of albList.slice(0, 25)) {
                  const albId = alb.id || "";
                  const albName = alb.name || "";
                  const albType = (alb.albumType || alb.album_type || alb.type || "single").toLowerCase();
                  const albRel = (alb.releaseDate || alb.release_date || "").slice(0, 10);
                  const albStats = albId ? await rapidGet(`https://${RAPIDAPI_HOST}/album/${encodeURIComponent(albId)}`) : null;
                  const trList = albStats?.tracks?.items || albStats?.tracks || [];
                  const isAlbum = albType === "album" || albType === "ep" || (Array.isArray(trList) && trList.length >= 3);
                  for (const it of Array.isArray(trList) ? trList : []) {
                    const t = it.track || it;
                    const sc = Number(t.streamCount || t.playcount || t.streams || 0);
                    if (sc > 0) rapidCount++;
                    mergeTrack(seenTrack, byNorm, {
                      trackId: t.id || t.name,
                      title: t.name || "",
                      album: albName,
                      type: isAlbum ? "album" : "single",
                      releasedAt: albRel,
                      realStreams: sc
                    });
                  }
                }
                break;
              }
            }
          }
        }
      }
    }

    if (useOfficial && doc.spotifyId) {
      try {
        const res = await fetch(`https://api.spotify.com/v1/artists/${doc.spotifyId}/albums?include_groups=album,single&market=US&limit=50`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.status === 403) useOfficial = false;
        else if (res.ok) {
          const albs = await res.json();
          for (const alb of albs?.items || []) {
            const trRes = await fetch(`https://api.spotify.com/v1/albums/${alb.id}/tracks?market=US&limit=50`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (!trRes.ok) continue;
            const trJson = await trRes.json();
            const isAlb = alb.album_type === "album" || (trJson?.items?.length >= 3);
            for (const tr of trJson?.items || []) {
              mergeTrack(seenTrack, byNorm, {
                trackId: tr.id,
                title: tr.name,
                album: alb.name,
                type: isAlb ? "album" : "single",
                releasedAt: (alb.release_date || "").slice(0, 10),
                realStreams: 0
              });
            }
          }
        }
      } catch {}
    }

    doc.releases = Array.from(seenTrack.values());
    doc.totalStreams = doc.releases.reduce((s, r) => s + Number(r.streams || 0), 0);
    doc.dayDelta = doc.releases.reduce((s, r) => s + Number(r.dayDelta || 0), 0);
    doc.updatedAt = nowIso;

    if (!Array.isArray(doc.history)) doc.history = [];
    const snap = { date: todayStr, followers: doc.followers || 0, monthlyListeners: doc.monthlyListeners || 0, streams: doc.totalStreams };
    const last = doc.history[doc.history.length - 1];
    if (last && last.date === todayStr) doc.history[doc.history.length - 1] = snap;
    else {
      doc.history.push(snap);
      if (doc.history.length > 365) doc.history = doc.history.slice(-365);
    }

    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");

    meta.spotifyId = doc.spotifyId;
    meta.followers = doc.followers || 0;
    meta.monthlyListeners = doc.monthlyListeners || 0;
    meta.totalStreams = doc.totalStreams;
    meta.dayDelta = doc.dayDelta;
    meta.trackCount = doc.releases.length;

    console.log(`[SP] ${name}: id=${doc.spotifyId || "-"} | kworb=${kworbCount} | embed=${embedCount} | rapid=${rapidCount} | totalTracks=${doc.releases.length} | streams=${doc.totalStreams}`);
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated Spotify stats (Kworb + Embed + RapidAPI[full=${FULL_SYNC}]) at ${nowIso}`);
}

main().catch((err) => {
  console.warn("Spotify update warning:", err.message);
  process.exit(0);
});
