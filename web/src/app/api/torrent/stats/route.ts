import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const TORRSERVER_URL = 'http://127.0.0.1:8090';

// FIX 3: IN-MEMORY CACHE LAYER (Non-blocking Stats)
const statsCache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 3000; // 3 seconds

export async function POST(req: NextRequest) {
  try {
    const { link } = await req.json();
    if (!link) return NextResponse.json({ error: 'Missing link' }, { status: 400 });

    const now = Date.now();
    const cached = statsCache.get(link);

    // RETURN CACHED DATA IMMEDIATELY
    if (cached && (now - cached.timestamp < CACHE_TTL)) {
      return NextResponse.json(cached.data);
    }

    try {
      const response = await axios.get(`${TORRSERVER_URL}/stream?link=${encodeURIComponent(link)}&stat`, {
        timeout: 1500 
      });

      statsCache.set(link, { data: response.data, timestamp: now });
      return NextResponse.json(response.data);
      
    } catch (error: any) {
      if (cached) return NextResponse.json(cached.data);
      return NextResponse.json({ 
        title: "Waiting for Swarm...", 
        stat: 0, 
        download_speed: 0, 
        loaded_size: 0,
        pending: true 
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Stats unavailable' }, { status: 200 });
  }
}
