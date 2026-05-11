import { NextRequest, NextResponse } from 'next/server';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Direct TorrServer endpoint for the browser/FFmpeg to reach
const TORRSERVER_URL = 'http://localhost:8090';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const link = searchParams.get('link');
  const index = searchParams.get('index') || '1';
  
  if (!link) {
    return new NextResponse('Magnet required', { status: 400 });
  }

  // The direct TorrServer stream URL
  const streamUrl = `${TORRSERVER_URL}/stream?link=${encodeURIComponent(link)}&index=${index}&play`;
  const range = req.headers.get('range');

  try {
    // FIX 2: AUTOMATIC CODEC DETECTION
    // Probe the stream. Passing Range header to ffprobe to fetch only initial bytes if possible
    const probeCommand = `ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of default=noprint_wrappers=1:nokey=1 ${range ? `-headers "Range: ${range}" ` : ''}"${streamUrl}"`;
    
    const { stdout } = await execAsync(probeCommand, { timeout: 5000 });
    const codec = stdout.trim().toLowerCase();

    if (codec === 'hevc' || codec === 'h265') {
      
      // Spawn FFmpeg to transcode H.265 -> H.264 on-the-fly
      const inputArgs = [];
      
      // FIX 3: Forward the original Range header
      if (range) {
        inputArgs.push('-headers', `Range: ${range}`);
      }
      inputArgs.push('-i', streamUrl);

      const ffmpegProcess = spawn('ffmpeg', [
        ...inputArgs,
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '23',
        '-c:a', 'aac',
        '-f', 'mp4',
        '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
        'pipe:1'
      ]);

      const readable = new ReadableStream({
        start(controller) {
          ffmpegProcess.stdout.on('data', (chunk) => controller.enqueue(chunk));
          ffmpegProcess.stdout.on('end', () => controller.close());
          ffmpegProcess.on('error', () => controller.close());
          req.signal.addEventListener('abort', () => {
            ffmpegProcess.kill();
            controller.close();
          });
        }
      });

      return new NextResponse(readable, {
        headers: {
          'Content-Type': 'video/mp4',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // FIX 1: KILL THE PIPE, USE A REDIRECT (For H.264 / browser-safe)
    return NextResponse.redirect(streamUrl);

  } catch (err: any) {
    // Fallback: If probe fails or times out, default to redirecting
    return NextResponse.redirect(streamUrl);
  }
}
