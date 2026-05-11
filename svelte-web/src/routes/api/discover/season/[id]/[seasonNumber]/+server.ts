import { json } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

const TMDB_API_KEY = env.TMDB_API_KEY || '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

export async function GET({ params }) {
  try {
    const { id, seasonNumber } = params;

    try {
      const res = await axios.get(`${TMDB_BASE_URL}/tv/${id}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`);
      const data = res.data;

      const standardizedEpisodes = data.episodes.map((ep: any) => ({
        Id: ep.id.toString(),
        IndexNumber: ep.episode_number,
        Name: ep.name,
        Overview: ep.overview,
        ImageTags: { Primary: ep.still_path ? `https://image.tmdb.org/t/p/w500${ep.still_path}` : null }
      }));

      return json(standardizedEpisodes);
    } catch (error: any) {
      console.error('TMDB Season Fetch Error:', error.message);
      return json([], { status: 200 }); 
    }
  } catch (err: any) {
    console.error('TMDB Season Route Error:', err);
    return json([], { status: 500 });
  }
}
