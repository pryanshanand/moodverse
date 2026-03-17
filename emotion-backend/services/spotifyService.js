/**
 * Spotify Web API service
 * Uses Client Credentials flow for public searches (no user login needed).
 * Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env
 */
const axios = require('axios')
const NodeCache = require('node-cache')

const cache = new NodeCache({ stdTTL: 3600 })  // 1-hour cache

let _accessToken = null
let _tokenExpiry  = null

// ── Get/refresh app-level access token ───────────────────────────
async function getAccessToken() {
  if (_accessToken && _tokenExpiry && Date.now() < _tokenExpiry) {
    return _accessToken
  }

  const clientId     = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

  if (!clientId || !clientSecret || clientId === 'your_spotify_client_id') {
    throw new Error('Spotify credentials not configured. Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env')
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const { data } = await axios.post(
    'https://accounts.spotify.com/api/token',
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  )

  _accessToken = data.access_token
  _tokenExpiry  = Date.now() + (data.expires_in - 60) * 1000  // refresh 60s early
  return _accessToken
}

// ── Search tracks by query + optional genre ───────────────────────
async function searchTracks(query, limit = 8) {
  const cacheKey = `tracks:${query}:${limit}`
  const cached   = cache.get(cacheKey)
  if (cached) return cached

  const token = await getAccessToken()
  const { data } = await axios.get('https://api.spotify.com/v1/search', {
    headers: { Authorization: `Bearer ${token}` },
    params:  { q: query, type: 'track', limit, market: 'IN' },
  })

  const tracks = (data.tracks?.items || []).map(t => ({
    spotifyId:   t.id,
    title:       t.name,
    artist:      t.artists.map(a => a.name).join(', '),
    album:       t.album.name,
    albumArt:    t.album.images[0]?.url || null,
    previewUrl:  t.preview_url,
    spotifyUrl:  t.external_urls.spotify,
    duration_ms: t.duration_ms,
    popularity:  t.popularity,
  }))

  cache.set(cacheKey, tracks)
  return tracks
}

// ── Get recommendations by seed genres ───────────────────────────
async function getRecommendationsByGenre(seedGenres, limit = 8) {
  const cacheKey = `genre-recs:${seedGenres.join(',')}:${limit}`
  const cached   = cache.get(cacheKey)
  if (cached) return cached

  const token  = await getAccessToken()
  const genres = seedGenres.slice(0, 5).join(',')   // Spotify max 5 seeds

  const { data } = await axios.get('https://api.spotify.com/v1/recommendations', {
    headers: { Authorization: `Bearer ${token}` },
    params:  { seed_genres: genres, limit, market: 'IN' },
  })

  const tracks = (data.tracks || []).map(t => ({
    spotifyId:   t.id,
    title:       t.name,
    artist:      t.artists.map(a => a.name).join(', '),
    albumArt:    t.album.images[0]?.url || null,
    previewUrl:  t.preview_url,
    spotifyUrl:  t.external_urls.spotify,
    duration_ms: t.duration_ms,
    popularity:  t.popularity,
  }))

  cache.set(cacheKey, tracks)
  return tracks
}

// ── Mood cluster → Spotify query ──────────────────────────────────
const CLUSTER_QUERIES = {
  0: { query: 'happy upbeat feel good pop',    genres: ['pop','dance','happy'] },
  1: { query: 'chill lofi calm acoustic',      genres: ['chill','acoustic','ambient'] },
  2: { query: 'sad emotional indie melancholic',genres: ['sad','indie','blues'] },
  3: { query: 'intense rock angry powerful',   genres: ['rock','metal','hip-hop'] },
  4: { query: 'calming anxiety relief meditation', genres: ['ambient','meditation','new-age'] },
}

async function getTracksForCluster(clusterId, limit = 8) {
  const config = CLUSTER_QUERIES[clusterId] || CLUSTER_QUERIES[1]
  try {
    // Try genre-based first, fall back to search
    const tracks = await getRecommendationsByGenre(config.genres, limit)
    if (tracks.length > 0) return { tracks, source: 'spotify_recommendations' }
  } catch { /* fall through to search */ }

  const tracks = await searchTracks(config.query, limit)
  return { tracks, source: 'spotify_search' }
}

module.exports = { searchTracks, getRecommendationsByGenre, getTracksForCluster }
