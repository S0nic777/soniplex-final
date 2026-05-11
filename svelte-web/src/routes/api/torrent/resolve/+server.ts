import { json } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

const TORRSERVER_URL = env.TORRSERVER_URL || 'http://torrserver:8090';

export async function POST({ request }) {
  try {
    const { link } = await request.json();
    if (!link) return json({ error: 'Missing link' }, { status: 400 });

    console.log('1. Received magnet:', link);
    console.log('2. Sending to TorrServer:', TORRSERVER_URL);

    try {
      const response = await axios.post(`${TORRSERVER_URL}/torrents`, {
         action: 'add',
         link: link,
         save_to_db: true
      }, { timeout: 3000 });
      console.log('3. TorrServer add response:', response.status);
    } catch (e: any) {
      console.error('TorrServer add error:', e.message);
    }

    let fileStats = null;
    let attempt = 0;
    // 500ms intervals, max timeout of 30 seconds -> 60 iterations
    for (let i = 0; i < 60; i++) {
       attempt = i + 1;
       try {
         const statRes = await axios.get(`${TORRSERVER_URL}/stream?link=${encodeURIComponent(link)}&stat`, { timeout: 2000 });
         console.log('4. Polling attempt:', attempt, 'result:', statRes.data);
         if (statRes.data?.file_stats?.length > 0) {
            fileStats = statRes.data.file_stats;
            break;
         }
       } catch (err) {
         // Silently retry
       }
       await new Promise(r => setTimeout(r, 500));
    }
    
    if (!fileStats) return json({ error: 'Swarm Timeout' }, { status: 503 });

    console.log('5. Files found:', fileStats);

    let largestFile = fileStats[0];
    for (const f of fileStats) if (f.length > largestFile.length) largestFile = f;

    console.log('6. Selected file:', largestFile);

    const streamUrl = `/api/torrent/stream?link=${encodeURIComponent(link)}&index=${largestFile.id}`;

    return json({ 
       streamUrl, 
       fileName: largestFile.path,
       size: largestFile.length,
       index: largestFile.id
    });

  } catch (error: any) {
    console.error('Torrent Resolve Error:', error);
    return json({ error: 'Resolution Failed' }, { status: 500 });
  }
}
