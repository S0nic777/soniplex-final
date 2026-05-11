import { NextRequest, NextResponse } from 'next/server';
import { ProwlarrClient } from '@/lib/prowlarr/client';

const PROWLARR_URL = process.env.PROWLARR_URL || 'http://localhost:9696';
const PROWLARR_API_KEY = process.env.PROWLARR_API_KEY || '';

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q');
  console.log(`Prowlarr Search: Querying for "${query}"...`);
  
  if (!query) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 });
  }

  if (!PROWLARR_API_KEY) {
    console.error('Prowlarr Search: API Key missing');
    return NextResponse.json({ error: 'Prowlarr API Key missing' }, { status: 500 });
  }

  const client = new ProwlarrClient(PROWLARR_URL, PROWLARR_API_KEY);

  try {
    const results = await client.search(query);
    console.log(`Prowlarr Search: Success! Raw results found: ${results?.length || 0}`);
    
    // Transform to simplified magnet list with robust extraction
    const magnets = results.map((item: any) => {
      let magnet = item.magnetUrl || item.downloadUrl || item.guid;
      
      // If no direct magnet, but we have an infoHash, reconstruct it!
      if ((!magnet || !magnet.startsWith('magnet:')) && item.infoHash) {
        magnet = `magnet:?xt=urn:btih:${item.infoHash}&dn=${encodeURIComponent(item.title)}`;
      }
      
      return {
        title: item.title,
        size: item.size,
        seeders: item.seeders,
        leechers: item.leechers,
        magnet: magnet,
        indexer: item.indexer,
      };
    }).filter((item: any) => item.magnet && item.magnet.startsWith('magnet:'));

    console.log(`Prowlarr Search: Filtered to ${magnets.length} streamable magnets`);
    return NextResponse.json(magnets.slice(0, 10)); 
  } catch (error: any) {
    console.error('Prowlarr API Error:', error.response?.data || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
