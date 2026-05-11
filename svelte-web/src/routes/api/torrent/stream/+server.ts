import { json } from '@sveltejs/kit';
import { spawn } from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';
import { env } from '$env/dynamic/private';

const execAsync = promisify(exec);

// Internal Docker address for TorrServer
const TORRSERVER_INTERNAL = env.TORRSERVER_URL || 'http://torrserver:8090';

export async function GET({ request, url }) {
  try {
    const link = url.searchParams.get('link');
    const index = url.searchParams.get('index') || '1';
    
    if (!link) {
      return new Response('Magnet required', { status: 400 });
    }

    // The internal URL for FFmpeg/ffprobe to read from
    const internalStreamUrl = `${TORRSERVER_INTERNAL}/stream?link=${encodeURIComponent(link)}&index=${index}&play`;
    
    // The public URL to redirect the browser to (routed through Nginx)
    const host = request.headers.get('host')?.split(':')[0] || '127.0.0.1';
    // Use the alias configured in Nginx
    const directUrl = `http://${host}:8090/stream?link=${encodeURIComponent(link)}&index=${index}&play`;

    try {
      const { stdout } = await execAsync(`ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of default=noprint_wrappers=1:nokey=1 "${internalStreamUrl}"`, { timeout: 5000 });
      const codec = stdout.trim().toLowerCase();

      if (codec === 'hevc' || codec === 'h265') {
        const range = request.headers.get('range');
        const inputArgs = [];
        if (range) {
          inputArgs.push('-headers', `Range: ${range}`);
        }
        inputArgs.push('-i', internalStreamUrl);

        const ffmpegArgs = [
          ...inputArgs,
          '-c:v', 'libx264',
          '-preset', 'ultrafast',
          '-tune', 'zerolatency',
          '-c:a', 'aac',
          '-b:a', '128k',
          '-f', 'mp4',
          '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
          'pipe:1'
        ];

        const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);

        const readable = new ReadableStream({
          start(controller) {
            ffmpegProcess.stdout.on('data', (chunk) => controller.enqueue(chunk));
            ffmpegProcess.stdout.on('end', () => controller.close());
            ffmpegProcess.on('error', () => controller.close());
            request.signal.addEventListener('abort', () => {
              ffmpegProcess.kill();
              controller.close();
            });
          }
        });

        return new Response(readable as any, {
          headers: {
            'Content-Type': 'video/mp4',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
          }
        });
      }

      return Response.redirect(directUrl, 302);

    } catch (err: any) {
      console.error('ffprobe or transcode error:', err);
      return Response.redirect(directUrl, 302);
    }
  } catch (err: any) {
    console.error('Torrent Stream Error:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
