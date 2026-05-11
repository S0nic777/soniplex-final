import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

const API_URL = env.JELLYFIN_URL || 'http://jellyfin:8096';
const API_KEY = env.JELLYFIN_API_KEY || '';

export async function GET({ request, params, url }) {
  try {
    const path = params.path;
    const searchParams = url.searchParams.toString();
    const fetchUrl = `${API_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000); 

    const headers = new Headers();
    request.headers.forEach((val, key) => headers.append(key, val));
    headers.set('X-Emby-Token', API_KEY);
    headers.set('Accept', 'application/json, image/*, */*');
    headers.set('ngrok-skip-browser-warning', 'true');
    headers.delete('host');
    headers.delete('connection');
    headers.delete('upgrade');

    const response = await fetch(fetchUrl, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    clearTimeout(id);

    const contentType = response.headers.get('content-type');

    if (!response.ok) {
      if (path.includes('/Images/') && response.status === 404) {
         console.warn(`Jellyfin: Image not found, serving placeholder for ${path}`);
         return Response.redirect('https://via.placeholder.com/500x750.png?text=Poster+Coming+Soon', 302);
      }
      
      console.error(`Jellyfin Error (${response.status}): ${response.statusText}`);
      return json({ error: 'Failed to fetch from Jellyfin' }, { status: response.status });
    }

    if (contentType && contentType.startsWith('image/')) {
      const buffer = await response.arrayBuffer();
      return new Response(buffer, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    if (
      path.includes('stream') || 
      path.includes('Download') || 
      path.endsWith('.m3u8') || 
      path.endsWith('.ts') || 
      (contentType && (contentType.startsWith('video/') || contentType.startsWith('audio/') || contentType.includes('mpegurl')))
    ) {
      return new Response(response.body as any, {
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
    return json(data);
  } catch (error: any) {
    console.error('Jellyfin Proxy Error [GET]:', error);
    return json(
      { error: error.name === 'AbortError' ? 'Request Timeout' : 'Internal Server Error' },
      { status: error.name === 'AbortError' ? 504 : 500 }
    );
  }
}

export async function POST({ request, params, url }) {
  try {
    const path = params.path;
    const searchParams = url.searchParams.toString();
    const fetchUrl = `${API_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;
    
    let body;
    try {
      body = await request.json();
    } catch (e) {
      body = {};
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000);

    const headers = new Headers();
    request.headers.forEach((val, key) => headers.append(key, val));
    headers.set('X-Emby-Token', API_KEY);
    headers.set('Content-Type', 'application/json');
    headers.set('Accept', 'application/json');
    headers.set('ngrok-skip-browser-warning', 'true');
    headers.delete('host');
    headers.delete('connection');
    headers.delete('upgrade');

    const response = await fetch(fetchUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(id);

    if (!response.ok) {
      return json({ error: 'Failed to post to Jellyfin' }, { status: response.status });
    }

    const data = await response.json();
    return json(data);
  } catch (error: any) {
    console.error('Jellyfin Proxy Error [POST]:', error);
    return json(
      { error: error.name === 'AbortError' ? 'Request Timeout' : 'Internal Server Error' },
      { status: error.name === 'AbortError' ? 504 : 500 }
    );
  }
}

export async function DELETE({ request, params, url }) {
  try {
    const path = params.path;
    const searchParams = url.searchParams.toString();
    const fetchUrl = `${API_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000);

    const headers = new Headers();
    request.headers.forEach((val, key) => headers.append(key, val));
    headers.set('X-Emby-Token', API_KEY);
    headers.set('Accept', 'application/json');
    headers.set('ngrok-skip-browser-warning', 'true');
    headers.delete('host');
    headers.delete('connection');
    headers.delete('upgrade');

    const response = await fetch(fetchUrl, {
      method: 'DELETE',
      headers,
      signal: controller.signal,
    });

    clearTimeout(id);

    if (!response.ok) {
      return json({ error: 'Failed to delete in Jellyfin' }, { status: response.status });
    }

    let data;
    try {
        data = await response.json();
    } catch(e) {
        data = { success: true };
    }
    return json(data);
  } catch (error: any) {
    console.error('Jellyfin Proxy Error [DELETE]:', error);
    return json(
      { error: error.name === 'AbortError' ? 'Request Timeout' : 'Internal Server Error' },
      { status: error.name === 'AbortError' ? 504 : 500 }
    );
  }
}
