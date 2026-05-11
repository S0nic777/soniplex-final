import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const TMDB_API_KEY = '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';
const JELLYFIN_URL = 'http://127.0.0.1:8096';
const JELLYFIN_API_KEY = '912b547c90cd47609da6ef44b91db038';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q') || searchParams.get('query');

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  try {
    console.log(`Search API: Performing dual search for "${query}"`);

    // 1. Search Online (Direct TMDB bypasses ISP block)
    const onlineSearchPromise = axios.get(`${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`, { timeout: 5000 })
      .then(res => res.data.results.map((item: any) => ({
        id: item.id,
        title: item.title || item.name,
        mediaType: item.media_type || (item.first_air_date ? 'tv' : 'movie'),
        posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w200${item.poster_path}` : null,
        releaseDate: item.release_date || item.first_air_date,
        overview: item.overview,
        source: 'online'
      })))
      .catch(err => {
        console.error('Online Search Failed:', err.message);
        return [];
      });

    // 2. Search Local Library (Jellyfin)
    const localSearchPromise = axios.get(`${JELLYFIN_URL}/Items`, {
      params: {
        SearchTerm: query,
        Recursive: true,
        IncludeItemTypes: 'Movie,Series',
        Fields: 'PrimaryImageAspectRatio,Overview',
        Limit: 10
      },
      headers: { 'X-Emby-Token': JELLYFIN_API_KEY },
      timeout: 5000
    })
      .then(res => (res.data.Items || []).map((item: any) => ({
        id: item.Id,
        title: item.Name,
        mediaType: item.Type === 'Series' ? 'tv' : 'movie',
        posterPath: item.ImageTags?.Primary ? `/api/jellyfin/Items/${item.Id}/Images/Primary?quality=60` : null,
        releaseDate: item.PremiereDate,
        overview: item.Overview,
        source: 'local'
      })))
      .catch(err => {
        console.error('Local Search Failed:', err.message);
        return [];
      });

    const [onlineResults, localResults] = await Promise.all([onlineSearchPromise, localSearchPromise]);

    // Merge results, prioritizing local items
    const mergedResults = [...localResults, ...onlineResults];

    return NextResponse.json({ results: mergedResults });
  } catch (error: any) {
    console.error('Search API Critical Error:', error.message);
    return NextResponse.json({ results: [] }, { status: 200 }); // Fail gracefully
  }
}
