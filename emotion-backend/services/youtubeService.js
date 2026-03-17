/**
 * YouTube Data API v3 service
 * Set YOUTUBE_API_KEY in .env
 * Get key from: https://console.cloud.google.com → YouTube Data API v3
 */
const axios = require('axios')
const NodeCache = require('node-cache')

const cache = new NodeCache({ stdTTL: 3600 })

const YT_BASE = 'https://www.googleapis.com/youtube/v3'

// ── Mood cluster → YouTube search queries ─────────────────────────
const CLUSTER_QUERIES = {
  0: ['happy music playlist 2024', 'feel good hits', 'upbeat energy music'],
  1: ['lofi chill study music', 'calm relaxing background music', 'peaceful piano music'],
  2: ['sad songs playlist', 'emotional healing music', 'melancholic indie playlist'],
  3: ['intense workout music', 'rock music stress release', 'powerful motivational music'],
  4: ['anxiety relief music', 'calming music for stress', '4-7-8 breathing guided'],
}

// ── Search videos ─────────────────────────────────────────────────
async function searchVideos(query, maxResults = 4) {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey || apiKey === 'your_youtube_api_key') {
    throw new Error('YouTube API key not configured. Set YOUTUBE_API_KEY in .env')
  }

  const cacheKey = `yt:${query}:${maxResults}`
  const cached   = cache.get(cacheKey)
  if (cached) return cached

  const { data } = await axios.get(`${YT_BASE}/search`, {
    params: {
      key:        apiKey,
      q:          query,
      part:       'snippet',
      type:       'video',
      maxResults,
      videoCategoryId: '10',   // Music category
      order:      'relevance',
      safeSearch: 'moderate',
      relevanceLanguage: 'en',
    },
  })

  const videos = (data.items || []).map(item => ({
    youtubeId:   item.id.videoId,
    title:       item.snippet.title,
    channelName: item.snippet.channelTitle,
    description: item.snippet.description?.slice(0, 120),
    thumbnail:   item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
    url:         `https://www.youtube.com/watch?v=${item.id.videoId}`,
    publishedAt: item.snippet.publishedAt,
  }))

  cache.set(cacheKey, videos)
  return videos
}

// ── Get videos for a mood cluster ─────────────────────────────────
async function getVideosForCluster(clusterId, count = 4) {
  const queries = CLUSTER_QUERIES[clusterId] || CLUSTER_QUERIES[1]

  // Use first query; try fallbacks if it fails
  for (const query of queries) {
    try {
      const videos = await searchVideos(query, count)
      if (videos.length > 0) return { videos, query, source: 'youtube' }
    } catch (err) {
      console.warn(`YouTube search failed for "${query}":`, err.message)
    }
  }
  return { videos: [], query: queries[0], source: 'unavailable' }
}

module.exports = { searchVideos, getVideosForCluster }
