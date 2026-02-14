import * as fs from 'fs';
import * as path from 'path';

interface Album {
  id: string;
  title: string;
  artist: string;
  releaseYear: number;
  genres: string[];
  durationSeconds: number;
  trackCount: number;
  coverUrl?: string;
}

interface LastFmArtist {
  name: string;
  mbid?: string;
}

interface LastFmAlbum {
  name: string;
  artist: LastFmArtist | string;
  mbid?: string;
  image?: Array<{ '#text': string; size: string }>;
}

interface MusicBrainzRelease {
  id: string;
  title: string;
  date?: string;
  'release-group'?: {
    'primary-type'?: string;
  };
  media?: Array<{
    'track-count': number;
    tracks?: Array<{
      length?: number;
    }>;
  }>;
}

interface MusicBrainzReleaseDetails {
  id: string;
  title: string;
  date?: string;
  genres?: Array<{ name: string }>;
  media?: Array<{
    'track-count': number;
    tracks?: Array<{
      length?: number;
      recording?: {
        length?: number;
      };
    }>;
  }>;
}

const LASTFM_API_KEY = process.env.LASTFM_API_KEY;
const USER_AGENT = 'Albumdle/1.0.0 (https://github.com/albumdle)';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchLastFmTopArtists(limit: number = 100): Promise<LastFmArtist[]> {
  if (!LASTFM_API_KEY) {
    throw new Error('LASTFM_API_KEY environment variable is required');
  }

  const url = `https://ws.audioscrobbler.com/2.0/?method=chart.gettopartists&api_key=${LASTFM_API_KEY}&format=json&limit=${limit}`;

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    throw new Error(`Last.fm API error: ${response.status}`);
  }

  const data = await response.json();
  return data.artists.artist;
}

async function fetchLastFmArtistTopAlbums(
  artist: string,
  limit: number = 5
): Promise<LastFmAlbum[]> {
  if (!LASTFM_API_KEY) {
    throw new Error('LASTFM_API_KEY environment variable is required');
  }

  const url = `https://ws.audioscrobbler.com/2.0/?method=artist.gettopalbums&artist=${encodeURIComponent(artist)}&api_key=${LASTFM_API_KEY}&format=json&limit=${limit}`;

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    console.warn(`Failed to fetch albums for ${artist}: ${response.status}`);
    return [];
  }

  const data = await response.json();
  return data.topalbums?.album || [];
}

async function searchMusicBrainzRelease(
  title: string,
  artist: string
): Promise<MusicBrainzRelease | null> {
  const query = `release:"${title}" AND artist:"${artist}" AND primarytype:album`;
  const url = `https://musicbrainz.org/ws/2/release?query=${encodeURIComponent(query)}&fmt=json&limit=1`;

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    console.warn(`MusicBrainz search failed for ${title} by ${artist}: ${response.status}`);
    return null;
  }

  const data = await response.json();
  return data.releases?.[0] || null;
}

async function fetchMusicBrainzReleaseDetails(
  releaseId: string
): Promise<MusicBrainzReleaseDetails | null> {
  const url = `https://musicbrainz.org/ws/2/release/${releaseId}?inc=recordings+genres&fmt=json`;

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    console.warn(`MusicBrainz release fetch failed for ${releaseId}: ${response.status}`);
    return null;
  }

  return response.json();
}

function normalizeGenre(genre: string): string {
  const mapping: Record<string, string> = {
    'hip hop': 'hip-hop',
    hiphop: 'hip-hop',
    'hip-hop/rap': 'hip-hop',
    'r&b': 'rnb',
    'r & b': 'rnb',
    'rhythm and blues': 'rnb',
    'rock and roll': 'rock',
    'rock & roll': 'rock',
    'pop rock': 'pop-rock',
    'pop/rock': 'pop-rock',
    electronic: 'electronic',
    electro: 'electronic',
    edm: 'electronic',
  };

  const normalized = genre.toLowerCase().trim();
  return mapping[normalized] || normalized;
}

function extractYear(dateStr?: string): number | null {
  if (!dateStr) return null;
  const match = dateStr.match(/^(\d{4})/);
  return match ? parseInt(match[1], 10) : null;
}

function calculateTotalDuration(media?: MusicBrainzReleaseDetails['media']): number {
  if (!media) return 0;

  let totalMs = 0;
  for (const medium of media) {
    if (medium.tracks) {
      for (const track of medium.tracks) {
        const length = track.recording?.length || track.length;
        if (length) {
          totalMs += length;
        }
      }
    }
  }

  return Math.round(totalMs / 1000);
}

function countTracks(media?: MusicBrainzReleaseDetails['media']): number {
  if (!media) return 0;
  return media.reduce((sum, m) => sum + (m['track-count'] || 0), 0);
}

function getCoverUrl(images?: LastFmAlbum['image']): string | undefined {
  if (!images || images.length === 0) return undefined;
  const large = images.find((img) => img.size === 'extralarge' || img.size === 'large');
  const url = large?.['#text'] || images[images.length - 1]?.['#text'];
  return url && url.length > 0 ? url : undefined;
}

async function seedAlbums(): Promise<void> {
  console.log('Starting album seeding...');

  if (!LASTFM_API_KEY) {
    console.error('Error: LASTFM_API_KEY environment variable is required');
    console.log('Get your free API key at: https://www.last.fm/api/account/create');
    process.exit(1);
  }

  const albums: Album[] = [];
  const seenAlbums = new Set<string>();

  // Fetch top artists from Last.fm
  console.log('Fetching top artists from Last.fm...');
  const artists = await fetchLastFmTopArtists(100);
  console.log(`Found ${artists.length} top artists`);

  for (let i = 0; i < artists.length; i++) {
    const artist = artists[i];
    console.log(`\n[${i + 1}/${artists.length}] Processing artist: ${artist.name}`);

    // Get top albums for this artist
    const artistAlbums = await fetchLastFmArtistTopAlbums(artist.name, 5);
    console.log(`  Found ${artistAlbums.length} albums`);

    for (const lfmAlbum of artistAlbums) {
      const albumKey = `${lfmAlbum.name.toLowerCase()}|${artist.name.toLowerCase()}`;
      if (seenAlbums.has(albumKey)) {
        console.log(`  Skipping duplicate: ${lfmAlbum.name}`);
        continue;
      }

      // Rate limit for MusicBrainz (1 req/sec)
      await delay(1100);

      // Search for the album in MusicBrainz
      const mbRelease = await searchMusicBrainzRelease(lfmAlbum.name, artist.name);
      if (!mbRelease) {
        console.log(`  Could not find MusicBrainz data for: ${lfmAlbum.name}`);
        continue;
      }

      // Rate limit again
      await delay(1100);

      // Get detailed release info
      const releaseDetails = await fetchMusicBrainzReleaseDetails(mbRelease.id);
      if (!releaseDetails) {
        console.log(`  Could not fetch details for: ${lfmAlbum.name}`);
        continue;
      }

      const year = extractYear(releaseDetails.date || mbRelease.date);
      const duration = calculateTotalDuration(releaseDetails.media);
      const trackCount = countTracks(releaseDetails.media);
      const genres = (releaseDetails.genres || [])
        .map((g) => normalizeGenre(g.name))
        .slice(0, 5);

      // Validate album data
      if (!year || year < 1950 || year > new Date().getFullYear()) {
        console.log(`  Invalid year for: ${lfmAlbum.name} (${year})`);
        continue;
      }

      if (trackCount < 1) {
        console.log(`  No tracks for: ${lfmAlbum.name}`);
        continue;
      }

      if (duration < 60) {
        console.log(`  Too short duration for: ${lfmAlbum.name} (${duration}s)`);
        continue;
      }

      const album: Album = {
        id: mbRelease.id,
        title: lfmAlbum.name,
        artist: artist.name,
        releaseYear: year,
        genres: genres.length > 0 ? genres : ['unknown'],
        durationSeconds: duration,
        trackCount,
        coverUrl: getCoverUrl(lfmAlbum.image),
      };

      albums.push(album);
      seenAlbums.add(albumKey);
      console.log(`  Added: ${album.title} (${album.releaseYear}) - ${trackCount} tracks`);
    }

    // Save progress every 20 artists
    if ((i + 1) % 20 === 0) {
      console.log(`\nProgress: ${albums.length} albums collected so far`);
    }
  }

  // Sort by artist name, then album title
  albums.sort((a, b) => {
    const artistCompare = a.artist.localeCompare(b.artist);
    if (artistCompare !== 0) return artistCompare;
    return a.title.localeCompare(b.title);
  });

  // Write to file
  const outputPath = path.join(__dirname, '../src/data/albums.json');
  fs.writeFileSync(outputPath, JSON.stringify(albums, null, 2));

  console.log(`\n========================================`);
  console.log(`Successfully seeded ${albums.length} albums!`);
  console.log(`Output file: ${outputPath}`);
  console.log(`========================================`);
}

seedAlbums().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
