import { json } from '@sveltejs/kit';
import { db } from '$lib/db';

export async function GET() {
  try {
    const userId = 'sonic-id-123'; 

    try {
      const requests = await db.request.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      return json(requests);
    } catch (error: any) {
      console.error('Requests DB Error:', error.message);
      return json({ error: error.message }, { status: 500 });
    }
  } catch (err: any) {
    console.error('Requests Route Error:', err);
    return json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST({ request }) {
  try {
    const userId = 'sonic-id-123'; 
    const body = await request.json();
    const { title, media_type, tmdb_id, poster_path } = body;

    try {
      const reqData = await db.request.create({
        data: {
          userId,
          title,
          mediaType: media_type,
          tmdbId: parseInt(tmdb_id),
          posterPath: poster_path,
          status: 'pending',
        },
      });
      return json(reqData);
    } catch (error: any) {
      console.error('Requests DB Create Error:', error.message);
      return json({ error: error.message }, { status: 500 });
    }
  } catch (err: any) {
    console.error('Requests POST Route Error:', err);
    return json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
