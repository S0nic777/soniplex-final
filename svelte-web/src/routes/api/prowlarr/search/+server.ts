import { json } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

const API_URL = env.PROWLARR_URL || 'http://prowlarr:9696';
const API_KEY = env.PROWLARR_API_KEY || 'f060ed6a036b4b5bacc5ae172c28a339';

export async function GET({ url }) {
  try {
    const query = url.searchParams.get('q');
    
    if (!query) {
      return json({ results: [] });
    }

    try {
      console.log('Prowlarr URL:', `${API_URL}/api/v1/search`);
      const response = await axios.get(`${API_URL}/api/v1/search`, {
        params: { query, apikey: API_KEY }
      });
      
      const rawResults = response.data || [];
      console.log('Prowlarr raw results count:', rawResults.length);

      const filtered = rawResults.map((item: any) => ({
        title: item.title,
        size: item.size,
        seeders: item.seeders,
        indexer: item.indexer,
        magnet: item.magnetUrl || item.downloadUrl,
        infoUrl: item.infoUrl
      })).filter((item: any) => item.magnet); 

      console.log('Filtered streamable results:', filtered.length);

      return json(filtered);
    } catch (error: any) {
      console.error('Prowlarr API Fetch Error:', error.message);
      return json({ results: [] });
    }
  } catch (err: any) {
    console.error('Prowlarr API Route Error:', err);
    return json({ results: [] }, { status: 500 });
  }
}
