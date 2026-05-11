import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const TORRSERVER_URL = 'http://127.0.0.1:8090';

export async function POST(req: NextRequest) {
  try {
    const { link } = await req.json();
    if (!link) return NextResponse.json({ error: 'Missing link' }, { status: 400 });

    try {
      await axios.post(`${TORRSERVER_URL}/torrents`, {
         action: 'add',
         link: link,
         save_to_db: true
      }, { timeout: 3000 });
    } catch (e) {}

    let fileStats = null;
    for (let i = 0; i < 40; i++) {
       try {
         const statRes = await axios.get(`${TORRSERVER_URL}/stream?link=${encodeURIComponent(link)}&stat`, { timeout: 1500 });
         if (statRes.data?.file_stats?.length > 0) {
            fileStats = statRes.data.file_stats;
            break;
         }
       } catch (err) {}
       await new Promise(r => setTimeout(r, 500));
    }
    
    if (!fileStats) return NextResponse.json({ error: 'Swarm Timeout' }, { status: 503 });

    let largestFile = fileStats[0];
    for (const f of fileStats) if (f.length > largestFile.length) largestFile = f;

    const streamUrl = `/api/torrent/stream?link=${encodeURIComponent(link)}&index=${largestFile.id}`;

    return NextResponse.json({ 
       streamUrl, 
       fileName: largestFile.path,
       size: largestFile.length,
       index: largestFile.id
    });

  } catch (error: any) {
    return NextResponse.json({ error: 'Resolution Failed' }, { status: 500 });
  }
}
