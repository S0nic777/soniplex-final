import { NextRequest, NextResponse } from 'next/server';

const JELLYFIN_URL = process.env.JELLYFIN_URL || 'http://127.0.0.1:8096';
const JELLYFIN_API_KEY = process.env.JELLYFIN_API_KEY;

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const path = params.path.join('/');
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${JELLYFIN_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000); // 60 second timeout

    const response = await fetch(url, {
      headers: {
        'X-Emby-Token': JELLYFIN_API_KEY || '',
        'Accept': 'application/json, image/*, */*',
        'ngrok-skip-browser-warning': 'true',
      },
      signal: controller.signal,
    });

    clearTimeout(id);

    const contentType = response.headers.get('content-type');

    if (!response.ok) {
      // IMAGE 404 PLACEHOLDER FIX
      if (path.includes('/Images/') && response.status === 404) {
         console.warn(`Jellyfin: Image not found, serving placeholder for ${path}`);
         return NextResponse.redirect('https://via.placeholder.com/500x750.png?text=Poster+Coming+Soon');
      }
      
      console.error(`Jellyfin Error (${response.status}): ${response.statusText}`);
      return NextResponse.json(
        { error: 'Failed to fetch from Jellyfin' },
        { status: response.status }
      );
    }

    // IMAGE HANDLING FIX
    if (contentType && contentType.startsWith('image/')) {
      const buffer = await response.arrayBuffer();
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // VIDEO & BINARY STREAMING FIX
    if (
      path.includes('stream') || 
      path.includes('Download') || 
      path.endsWith('.m3u8') || 
      path.endsWith('.ts') || 
      (contentType && (contentType.startsWith('video/') || contentType.startsWith('audio/') || contentType.includes('mpegurl')))
    ) {
      return new NextResponse(response.body, {
        status: response.status,
        headers: {
          'Content-Type': contentType || 'video/mp4',
          'Content-Length': response.headers.get('content-length') || '',
          'Accept-Ranges': 'bytes',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Jellyfin Proxy Error:', error.message);
    return NextResponse.json(
      { error: error.name === 'AbortError' ? 'Request Timeout' : 'Internal Server Error' },
      { status: error.name === 'AbortError' ? 504 : 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const path = params.path.join('/');
  const url = `${JELLYFIN_URL}/${path}`;
  
  let body;
  try {
    body = await request.json();
  } catch (e) {
    body = {};
  }

  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'X-Emby-Token': JELLYFIN_API_KEY || '',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true', // Critical for Ngrok free tier
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(id);

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to post to Jellyfin' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Jellyfin Proxy Error:', error.message);
    return NextResponse.json(
      { error: error.name === 'AbortError' ? 'Request Timeout' : 'Internal Server Error' },
      { status: error.name === 'AbortError' ? 504 : 500 }
    );
  }
}
