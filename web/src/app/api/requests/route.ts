import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  // Check if it's a stats request
  if (req.nextUrl.pathname.endsWith('/stats')) {
    try {
      const [total, pending, approved] = await Promise.all([
        db.request.count(),
        db.request.count({ where: { status: 'pending' } }),
        db.request.count({ where: { status: 'approved' } }),
      ]);
      return NextResponse.json({ total, pending, approved });
    } catch (error: any) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  // Regular library request
  const userId = 'sonic-id-123'; // Hardcoded for zero-auth

  try {
    const requests = await db.request.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(requests);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const body = await req.json();
  const { title, media_type, tmdb_id, poster_path } = body;

  try {
    const request = await db.request.create({
      data: {
        userId,
        title,
        mediaType: media_type,
        tmdbId: parseInt(tmdb_id),
        posterPath: poster_path,
        status: 'pending',
      },
    });
    return NextResponse.json(request);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
