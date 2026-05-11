import { NextRequest, NextResponse } from 'next/server';
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [total, pending, approved] = await Promise.all([
      db.request.count(),
      db.request.count({ where: { status: 'pending' } }),
      db.request.count({ where: { status: 'approved' } }),
    ]);
    
    return NextResponse.json({ 
      total, 
      pending, 
      approved,
      mediaCount: total // Alias for dashboard compatibility
    });
  } catch (error: any) {
    console.error('Stats API Error:', error.message);
    return NextResponse.json({ total: 0, pending: 0, approved: 0 }, { status: 200 }); // Return zeros instead of error to keep UI clean
  }
}
