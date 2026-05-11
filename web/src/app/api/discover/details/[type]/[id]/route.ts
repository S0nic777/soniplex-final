import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Valid user-provided TMDB key
const TMDB_API_KEY = process.env.TMDB_API_KEY || '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

export async function GET(
  req: NextRequest,
  { params }: { params: { type: string; id: string } }
) {
  const { type, id } = params;

  try {
    // 1. Fetch direct from TMDB
    const res = await axios.get(`${TMDB_BASE_URL}/${type}/${id}?api_key=${TMDB_API_KEY}`, {
      timeout: 10000 
    });
    
    const data = res.data;

    // 2. Standardize the response for our Cinematic UI
    const standardized = {
      id: data.id,
      title: data.title || data.name,
      overview: data.overview,
      posterPath: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null,
      backdropPath: data.backdrop_path ? `https://image.tmdb.org/t/p/original${data.backdrop_path}` : null,
      releaseDate: data.release_date || data.first_air_date,
      voteAverage: data.vote_average,
      mediaType: type,
      runtime: data.runtime || (data.episode_run_time ? data.episode_run_time[0] : null),
      seasons: data.seasons ? data.seasons.map((s: any) => ({
        Id: s.season_number.toString(),
        Name: s.name,
        seasonNumber: s.season_number
      })).filter((s: any) => s.seasonNumber > 0) : [] // Filter out season 0 (Specials) by default
    };

    return NextResponse.json(standardized);
  } catch (error: any) {
    console.error('Direct TMDB Fetch Error:', error.message);
    
    // 3. Last Resort Fallback
    return NextResponse.json({
       id: id,
       title: "Metadata Unavailable",
       overview: "We could not reach the global database to retrieve details for this title.",
       posterPath: "https://via.placeholder.com/500x750.png?text=No+Poster",
       backdropPath: "https://via.placeholder.com/1920x1080.png?text=Background+Unavailable",
       mediaType: type
    });
  }
}
