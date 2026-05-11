import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Valid user-provided TMDB key
const TMDB_API_KEY = process.env.TMDB_API_KEY || '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3'; // Alternative mirror to bypass ISP blocks

// PERSISTENT CACHE FOR SMOOTH EXPERIENCE
let trendingCache: any[] = [];
let lastFetchTime = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 4; // Cache for 4 hours for speed

export async function GET() {
  const now = Date.now();
  
  if (trendingCache.length > 0 && (now - lastFetchTime < CACHE_DURATION)) {
     return NextResponse.json(trendingCache);
  }

  try {
    console.log('Trending API: Fetching live data directly from TMDB mirror...');
    const res = await axios.get(`${TMDB_BASE_URL}/trending/all/day?api_key=${TMDB_API_KEY}`, {
      timeout: 10000
    });
    
    if (res.data && res.data.results) {
      // Standardize to our app format
      const trending = res.data.results.map((item: any) => ({
        id: item.id,
        title: item.title || item.name,
        overview: item.overview,
        posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
        backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null,
        mediaType: item.media_type || 'movie',
        voteAverage: item.vote_average,
        releaseDate: item.release_date || item.first_air_date
      }));

      trendingCache = trending;
      lastFetchTime = now;
      console.log(`Trending API: Live TMDB Sync Success (${trending.length} items)`);
      return NextResponse.json(trending);
    }
  } catch (error: any) {
    console.error('Trending API: Direct TMDB sync failed:', error.message);
  }

  return NextResponse.json(trendingCache || []);
}
