import { json } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

const TMDB_API_KEY = env.TMDB_API_KEY || '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

let discoveryCache: any = null;
let lastFetchTime = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 4; // 4 hours

const standardize = (items: any[], type?: 'movie' | 'tv') => {
  return items.map((item: any) => ({
    id: item.id,
    title: item.title || item.name,
    overview: item.overview,
    posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
    backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null,
    mediaType: item.media_type || type || 'movie',
    voteAverage: item.vote_average,
    releaseDate: item.release_date || item.first_air_date
  }));
};

export async function GET() {
  try {
    const now = Date.now();
    
    if (discoveryCache && (now - lastFetchTime < CACHE_DURATION)) {
       return json(discoveryCache);
    }

    try {
      const [
        trendingRes,
        popularMoviesRes,
        popularTvRes,
        animeRes,
        actionMoviesRes
      ] = await Promise.all([
        axios.get(`${TMDB_BASE_URL}/trending/all/day?api_key=${TMDB_API_KEY}`),
        axios.get(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`),
        axios.get(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}`),
        axios.get(`${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_genres=16&sort_by=popularity.desc`),
        axios.get(`${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=28&sort_by=popularity.desc`)
      ]);

      const result = {
        trending: standardize(trendingRes.data.results),
        popularMovies: standardize(popularMoviesRes.data.results, 'movie'),
        popularTv: standardize(popularTvRes.data.results, 'tv'),
        anime: standardize(animeRes.data.results, 'tv'),
        actionMovies: standardize(actionMoviesRes.data.results, 'movie')
      };

      discoveryCache = result;
      lastFetchTime = now;
      
      return json(result);
    } catch (error: any) {
      console.error('Discovery API Fetch Error:', error.message);
      return json(discoveryCache || { trending: [], popularMovies: [], popularTv: [], anime: [], actionMovies: [] });
    }
  } catch (err: any) {
    console.error('Discovery API Route Error:', err);
    return json({ trending: [], popularMovies: [], popularTv: [], anime: [], actionMovies: [] }, { status: 500 });
  }
}
