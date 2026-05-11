import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';

const TORRSERVER_URL = 'http://127.0.0.1:8090';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const link = searchParams.get('link');
  const index = searchParams.get('index') || '1';

  if (!link) return new NextResponse('Missing link', { status: 400 });

  const targetUrl = `${TORRSERVER_URL}/stream?link=${encodeURIComponent(link)}&index=${index}&play`;

  // Spawn FFmpeg to copy video and transcode audio to AAC on the fly
  const ffmpeg = spawn('ffmpeg', [
    '-seekable', '0',
    '-i', targetUrl,
    '-c:v', 'libx264',
    '-preset', 'ultrafast',
    '-crf', '28',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '256k',
    '-ac', '2',
    '-f', 'matroska',
    'pipe:1'
  ]);

  const stream = new ReadableStream({
    start(controller) {
      ffmpeg.stdout.on('data', chunk => {
        try {
          controller.enqueue(chunk);
        } catch (e) {
          ffmpeg.kill('SIGKILL');
        }
      });
      
      ffmpeg.on('close', () => {
        try { controller.close(); } catch(e) {}
      });
    },
    cancel() {
      ffmpeg.kill('SIGKILL');
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'video/x-matroska',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache',
    }
  });
}
