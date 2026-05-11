import { json } from '@sveltejs/kit';
import { db } from '$lib/db';

export async function GET({ url }) {
  try {
    try {
      const [total, pending, approved] = await Promise.all([
        db.request.count(),
        db.request.count({ where: { status: 'pending' } }),
        db.request.count({ where: { status: 'approved' } }),
      ]);
      
      return json({ 
        total, 
        pending, 
        approved,
        mediaCount: total
      });
    } catch (error: any) {
      console.error('Stats API Error:', error.message);
      return json({ total: 0, pending: 0, approved: 0 }, { status: 200 }); 
    }
  } catch (err: any) {
    console.error('Stats Route Error:', err);
    return json({ total: 0, pending: 0, approved: 0 }, { status: 500 });
  }
}
