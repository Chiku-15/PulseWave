import fs from "node:fs";
import path from "node:path";

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = process.env.RAPIDAPI_SPOTIFY_HOST || "spotify-statistics-and-stream-count.p.rapidapi.com";

if (!RAPIDAPI_KEY && (!CLIENT_ID || !CLIENT_SECRET)) {
  console.log("Info: RAPIDAPI_KEY maupun SPOTIFY_CLIENT_ID belum disetel. Melewati update Spotify.");
  process.exit(0);
}

const INDEX_PATH = path.resolve("data/sp/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

async function getSpotifyToken() {
  if (!CLIENT_ID || !CLIENT_SECRET) return null;
  const creds = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.access_token || null;
}

async function spGet(endpoint, token) {
  if (!token) return null;
  const res = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (res.status === 403) {
    throw new Error("SPOTIFY_403_PREMIUM");
  }
  if (!res.ok) return null;
  return res.json();
}

async function rapidGet(url) {
  if (!RAPIDAPI_KEY) return null;
  const res = await fetch(url, {
    headers: {
      "x-rapidapi-key": RAPIDAPI_KEY,
      "x-rapidapi-host": RAPIDAPI_HOST
    }
  });
  if (!res.ok) return null;
  return res.json();
}

let workingSearchFn = null;
async function rapidSearchArtist(name) {
  const fns = workingSearchFn ? [workingSearchFn] : [
    (q) => `https://${RAPIDAPI_HOST}/search?q=${encodeURIComponent(q)}`,
    (q) => `https://${RAPIDAPI_HOST}/search?query=${encodeURIComponent(q)}`,
    (q) => `https://${RAPIDAPI_HOST}/search/${encodeURIComponent(q)}`
  ];
  for (const fn of fns) {
    try {
      const data = await rapidGet(fn(name));
      const items = data?.artists?.items || data?.artists || [];
      if (Array.isArray(items) && items.length) {
        workingSearchFn = fn;
        const exact = items.find((a) => String(a.name || "").toLowerCase() === name.toLowerCase());
        return exact || items[0];
      }
    } catch {}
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
    try {
      const data = await rapidGet(fn(artistId));
      if (data && (data.id || data.name || data.monthlyListeners || data.followers || data.topTracks)) {
        workingArtistFn = fn;
        return data;
      }
    } catch {}
  }
  return null;
}

let workingAlbumFn = null;
function extractTrackStreamMap(data) {
  const map = new Map();
  const items = data?.tracks?.items || data?.tracks || data?.items || data?.data?.albumUnion?.tracks?.items || [];
  if (!Array.isArray(items)) return map;
  for (const it of items) {
    const t = it.track || it;
    const tid = t.id || (t.uri ? t.uri.split(":").pop() : "");
    const pc = Number(t.streamCount || t.playcount || t.streams || 0);
    if (tid && pc > 0) map.set(tid, pc);
  }
  return map;
}

async function fetchAlbumPlaycounts(albumId) {
  if (!RAPIDAPI_KEY || !albumId) return null;
  const fns = workingAlbumFn ? [workingAlbumFn] : [
    (id) => `https://${RAPIDAPI_HOST}/album/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/albums/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/album/${encodeURIComponent(id)}/stats`,
    (id) => `https://${RAPIDAPI_HOST}/albums/${encodeURIComponent(id)}/stats`,
    (id) => `https://${RAPIDAPI_HOST}/album/?id=${encodeURIComponent(albumId)}`
  ];
  for (const fn of fns) {
    try {
      const data = await rapidGet(fn(albumId));
      if (!data) continue;
      const map = extractTrackStreamMap(data);
      if (map.size > 0) {
        workingAlbumFn = fn;
        return map;
      }
    } catch {}
  }
  return null;
}

async function main() {
  let token = await getSpotifyToken();
  let useOfficial = Boolean(token);
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  for (const [name, meta] of Object.entries(indexData.artists || {})) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const seenTrack = new Map((doc.releases || []).map((r) => [r.trackId, r]));
    const seenTitle = new Set();

    // Try Official Spotify Web API first (if token exists and account has Premium)
    if (useOfficial) {
      try {
        if (!doc.spotifyId) {
          const search = await spGet(`search?q=${encodeURIComponent(name)}&type=artist&limit=5`, token);
          const match = (search?.artists?.items || []).find(
            (a) => a.name.toLowerCase() === name.toLowerCase()
          ) || search?.artists?.items?.[0];
          if (match) doc.spotifyId = match.id;
        }
        if (doc.spotifyId) {
          const artist = await spGet(`artists/${doc.spotifyId}`, token);
          if (artist) {
            doc.followers = Number(artist.followers?.total || doc.followers || 0);
            doc.popularity = Number(artist.popularity || doc.popularity || 0);
          }
          const albumsRes = await spGet(`artists/${doc.spotifyId}/albums?include_groups=album,single&market=US&limit=50`, token);
          for (const alb of albumsRes?.items || []) {
            const tracksRes = await spGet(`albums/${alb.id}/tracks?market=US&limit=50`, token);
            const playMap = await fetchAlbumPlaycounts(alb.id);
            for (const tr of tracksRes?.items || []) {
              const norm = tr.name.toLowerCase().replace(/[^a-z0-9]/g, "");
              if (seenTitle.has(norm)) continue;
              seenTitle.add(norm);
              const prev = seenTrack.get(tr.id);
              const realStreams = playMap?.get(tr.id) || 0;
              const prevStreams = Number(prev?.streams || 0);
              const streams = realStreams > 0 ? realStreams : prevStreams;
              const dayDelta = (realStreams > 0 && prevStreams > 0) ? Math.max(0, realStreams - prevStreams) : Number(prev?.dayDelta || 0);
              seenTrack.set(tr.id, {
                trackId: tr.id,
                title: tr.name,
                album: alb.name,
                type: alb.album_type === "album" ? "album" : "single",
                releasedAt: (alb.release_date || "").slice(0, 10),
                streams,
                dayDelta
              });
            }
          }
        }
      } catch (err) {
        if (err.message === "SPOTIFY_403_PREMIUM") {
          console.log("Info: Spotify Web API resmi butuh akun Premium. Beralih otomatis ke RapidAPI...");
          useOfficial = false;
        } else {
          console.warn(`Warning Official API for ${name}: ${err.message}`);
        }
      }
    }

    // Fallback or primary mode via RapidAPI (works WITHOUT Spotify Premium!)
    if (!useOfficial && RAPIDAPI_KEY) {
      if (!doc.spotifyId) {
        const found = await rapidSearchArtist(name);
        if (found?.id) doc.spotifyId = found.id;
      }
      if (doc.spotifyId) {
        const aStats = await rapidArtistStats(doc.spotifyId);
        if (aStats) {
          if (aStats.followers || aStats.followerCount) {
            doc.followers = Number(aStats.followers?.total || aStats.followers || aStats.followerCount || doc.followers || 0);
          }
          if (aStats.monthlyListeners) {
            doc.monthlyListeners = Number(aStats.monthlyListeners);
          }
          // Fetch all artist albums/mini-albums/singles if endpoint is available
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
                for (const it of Array.isArray(trList) ? trList : []) {
                  const t = it.track || it;
                  const tid = t.id || t.name;
                  if (!tid) continue;
                  const norm = String(t.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                  if (seenTitle.has(norm)) continue;
                  seenTitle.add(norm);
                  const prev = seenTrack.get(tid);
                  const realStreams = Number(t.streamCount || t.playcount || t.streams || 0);
                  const prevStreams = Number(prev?.streams || 0);
                  const streams = realStreams > 0 ? realStreams : prevStreams;
                  const dayDelta = (realStreams > 0 && prevStreams > 0) ? Math.max(0, realStreams - prevStreams) : Number(prev?.dayDelta || 0);
                  seenTrack.set(tid, {
                    trackId: tid,
                    title: t.name || prev?.title || "",
                    album: albName || prev?.album || "",
                    type: (albType === "album" || albType === "ep" || (Array.isArray(trList) && trList.length >= 3)) ? "album" : "single",
                    releasedAt: albRel || prev?.releasedAt || "",
                    streams,
                    dayDelta
                  });
                }
              }
              break;
            }
          }
          const topTracks = aStats.topTracks || aStats.top_tracks || [];
          for (const tr of Array.isArray(topTracks) ? topTracks : []) {
            const tid = tr.id || tr.trackId || tr.name;
            const prev = seenTrack.get(tid);
            const realStreams = Number(tr.streamCount || tr.playcount || tr.streams || 0);
            const prevStreams = Number(prev?.streams || 0);
            const streams = realStreams > 0 ? realStreams : prevStreams;
            const dayDelta = (realStreams > 0 && prevStreams > 0) ? Math.max(0, realStreams - prevStreams) : Number(prev?.dayDelta || 0);
            seenTrack.set(tid, {
              trackId: tid,
              title: tr.name || tr.title || "",
              album: tr.album?.name || prev?.album || "",
              type: tr.album?.type || prev?.type || "single",
              releasedAt: (tr.album?.releaseDate || prev?.releasedAt || "").slice(0, 10),
              streams,
              dayDelta
            });
          }
        }
      }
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
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated Spotify stats at ${nowIso}`);
}

main().catch((err) => {
  console.warn("Spotify update warning:", err.message);
  process.exit(0);
});
