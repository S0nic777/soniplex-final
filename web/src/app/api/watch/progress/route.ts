import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const body = await req.json();
  const { mediaId, mediaType, positionTicks, isFinished } = body;

  try {
    const watchHistory = await db.watchHistory.upsert({
      where: {
        userId_mediaId: {
          userId,
          mediaId,
        },
      },
      update: {
        positionTicks: BigInt(Math.floor(positionTicks)),
        isFinished,
        lastWatchedAt: new Date(),
      },
      create: {
        userId,
        mediaId,
        mediaType,
        positionTicks: BigInt(Math.floor(positionTicks)),
        isFinished,
      },
    });

    // Serialize BigInt for JSON response
    const responseData = {
      ...watchHistory,
      positionTicks: watchHistory.positionTicks.toString(),
    };

    return NextResponse.json(responseData);
  } catch (error: any) {
    console.error("Failed to save watch history:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
