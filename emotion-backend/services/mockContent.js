/**
 * Mock content data — used when Spotify/YouTube API keys aren't set.
 * Replace with real API data in production.
 */

const MOCK_TRACKS = {
  0: [ // Energetic
    { spotifyId: 'mock_e1', title: "Can't Stop the Feeling!", artist: 'Justin Timberlake', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 236000 },
    { spotifyId: 'mock_e2', title: 'Happy',                   artist: 'Pharrell Williams',  albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 233000 },
    { spotifyId: 'mock_e3', title: 'Uptown Funk',             artist: 'Bruno Mars',          albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 270000 },
    { spotifyId: 'mock_e4', title: 'Shake It Off',            artist: 'Taylor Swift',        albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 219000 },
    { spotifyId: 'mock_e5', title: 'Levitating',              artist: 'Dua Lipa',            albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 203000 },
    { spotifyId: 'mock_e6', title: 'Blinding Lights',         artist: 'The Weeknd',          albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 200000 },
  ],
  1: [ // Calm
    { spotifyId: 'mock_c1', title: 'Coffee',             artist: 'beabadoobee',   albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 143000 },
    { spotifyId: 'mock_c2', title: 'Skinny Love',        artist: 'Bon Iver',      albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 238000 },
    { spotifyId: 'mock_c3', title: 'The Night We Met',   artist: 'Lord Huron',    albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 208000 },
    { spotifyId: 'mock_c4', title: 'Comptine d\'un Autre Été', artist: 'Yann Tiersen', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 146000 },
    { spotifyId: 'mock_c5', title: 'River Flows in You', artist: 'Yiruma',        albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 199000 },
    { spotifyId: 'mock_c6', title: 'Intro',              artist: 'The XX',        albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 138000 },
  ],
  2: [ // Melancholic
    { spotifyId: 'mock_m1', title: 'Fade Into You',        artist: 'Mazzy Star',  albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 306000 },
    { spotifyId: 'mock_m2', title: 'Holocene',             artist: 'Bon Iver',    albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 337000 },
    { spotifyId: 'mock_m3', title: 'Like Real People Do',  artist: 'Hozier',      albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 187000 },
    { spotifyId: 'mock_m4', title: 'Let Her Go',           artist: 'Passenger',   albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 252000 },
    { spotifyId: 'mock_m5', title: 'The Night Will Always Win', artist: 'James',  albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 250000 },
    { spotifyId: 'mock_m6', title: 'Someone Like You',     artist: 'Adele',       albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 285000 },
  ],
  3: [ // Tense
    { spotifyId: 'mock_t1', title: 'Enter Sandman',    artist: 'Metallica',       albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 331000 },
    { spotifyId: 'mock_t2', title: 'Numb',             artist: 'Linkin Park',     albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 185000 },
    { spotifyId: 'mock_t3', title: 'Break Stuff',      artist: 'Limp Bizkit',     albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 167000 },
    { spotifyId: 'mock_t4', title: 'Killing in the Name', artist: 'Rage Against the Machine', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 313000 },
    { spotifyId: 'mock_t5', title: 'Given Up',         artist: 'Linkin Park',     albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 189000 },
    { spotifyId: 'mock_t6', title: 'Bulls on Parade',  artist: 'Rage Against the Machine', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 252000 },
  ],
  4: [ // Anxious
    { spotifyId: 'mock_a1', title: 'Weightless',      artist: 'Marconi Union',    albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 488000 },
    { spotifyId: 'mock_a2', title: 'Clair de Lune',   artist: 'Claude Debussy',   albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 282000 },
    { spotifyId: 'mock_a3', title: 'Breathe',         artist: 'Pink Floyd',       albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 169000 },
    { spotifyId: 'mock_a4', title: 'Experience',      artist: 'Ludovico Einaudi', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 313000 },
    { spotifyId: 'mock_a5', title: 'Divenire',        artist: 'Ludovico Einaudi', albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 386000 },
    { spotifyId: 'mock_a6', title: 'Gymnopédie No.1', artist: 'Erik Satie',       albumArt: null, previewUrl: null, spotifyUrl: '#', duration_ms: 196000 },
  ],
}

const MOCK_VIDEOS = {
  0: [
    { youtubeId: 'ZbZSe6N_BXs', title: 'Happy — Pharrell Williams (Official Video)', channelName: 'Pharrell Williams', thumbnail: null, url: 'https://www.youtube.com/watch?v=ZbZSe6N_BXs' },
    { youtubeId: 'ru0K8uYEZWw', title: 'Best Feel Good Songs — Happy Playlist', channelName: 'GoodVibes', thumbnail: null, url: 'https://www.youtube.com/watch?v=ru0K8uYEZWw' },
  ],
  1: [
    { youtubeId: '5qap5aO4i9A', title: 'Lofi Hip Hop Radio — Beats to Relax/Study to', channelName: 'Lofi Girl', thumbnail: null, url: 'https://www.youtube.com/watch?v=5qap5aO4i9A' },
    { youtubeId: 'lTRiuFIWV54', title: 'Calm Piano Music — Peaceful Background', channelName: 'RelaxingRecords', thumbnail: null, url: 'https://www.youtube.com/watch?v=lTRiuFIWV54' },
  ],
  2: [
    { youtubeId: 'tgIqecROs5M', title: 'Sad Songs Playlist — When You Need to Cry', channelName: 'MelodyMood', thumbnail: null, url: 'https://www.youtube.com/watch?v=tgIqecROs5M' },
    { youtubeId: 'hT_nvWreIhg', title: 'Healing Music for Sadness', channelName: 'HealingVibes', thumbnail: null, url: 'https://www.youtube.com/watch?v=hT_nvWreIhg' },
  ],
  3: [
    { youtubeId: 'CD-E6lKtwaY', title: 'Workout Music — Best Angry Songs', channelName: 'WorkoutMix', thumbnail: null, url: 'https://www.youtube.com/watch?v=CD-E6lKtwaY' },
    { youtubeId: 'KxGRhd_iWuE', title: 'Intense Workout Playlist 2024', channelName: 'GymHits', thumbnail: null, url: 'https://www.youtube.com/watch?v=KxGRhd_iWuE' },
  ],
  4: [
    { youtubeId: 'UfcAVejslrU', title: '8 Hour Sleep Music — Anxiety Relief', channelName: 'PowerThoughts', thumbnail: null, url: 'https://www.youtube.com/watch?v=UfcAVejslrU' },
    { youtubeId: 'inpok4MKVLM', title: '4-7-8 Breathing Exercise — Guided', channelName: 'MindfulMoments', thumbnail: null, url: 'https://www.youtube.com/watch?v=inpok4MKVLM' },
  ],
}

function getMockContent(clusterId) {
  const id = parseInt(clusterId)
  return {
    tracks: MOCK_TRACKS[id] || MOCK_TRACKS[1],
    videos: MOCK_VIDEOS[id] || MOCK_VIDEOS[1],
    source: 'mock',
  }
}

module.exports = { getMockContent }
