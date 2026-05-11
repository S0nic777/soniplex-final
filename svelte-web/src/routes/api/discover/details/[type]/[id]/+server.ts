import { json } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

const TMDB_API_KEY = env.TMDB_API_KEY || '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

export async function GET({ params }) {
  try {
    const { type, id } = params;

    try {
      const res = await axios.get(`${TMDB_BASE_URL}/${type}/${id}?api_key=${TMDB_API_KEY}`, {
        timeout: 10000 
      });
      
      const data = res.data;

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
        })).filter((s: any) => s.seasonNumber > 0) : []
      };

      return json(standardized);
    } catch (error: any) {
      console.error('Direct TMDB Fetch Error:', error.message);
      
      return json({
         id: id,
         title: "Metadata Unavailable",
         overview: "We could not reach the global database to retrieve details for this title.",
         posterPath: "https://via.placeholder.com/500x750.png?text=No+Poster",
         backdropPath: "https://via.placeholder.com/1920x1080.png?text=Background+Unavailable",
         mediaType: type
      });
    }
  } catch (err: any) {
    console.error('TMDB Details Route Error:', err);
    return json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
