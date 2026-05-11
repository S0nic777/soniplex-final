import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch data directly from local qBittorrent container
    // By default, if accessed locally, it might not need auth, or uses the cookie.
    // If you set a password for qBittorrent, you would pass an auth cookie here.
    const response = await fetch('http://localhost:8080/api/v2/torrents/info', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 } // Always fresh
    });

    if (!response.ok) {
      throw new Error(`qBittorrent responded with ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to fetch from qBittorrent:', error.message);
    return NextResponse.json({ error: 'Failed to connect to Download Client', details: error.message }, { status: 500 });
  }
}
