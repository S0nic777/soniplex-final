import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { itemid: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const itemId = params.itemid;
  const baseUrl = process.env.NEXT_PUBLIC_JELLYFIN_URL;
  const apiKey = process.env.JELLYFIN_API_KEY;

  const downloadUrl = `${baseUrl}/Items/${itemId}/Download?api_key=${apiKey}`;

  return NextResponse.json({ 
    downloadUrl,
    filename: `media-${itemId}.mkv` // Ideally fetch real filename from Jellyfin
  });
}
