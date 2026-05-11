import { NextResponse } from "next/server";

export function middleware() {
  // Authentication completely disabled as requested.
  // This allows direct access to all pages without login.
  return NextResponse.next();
}

export const config = {
  matcher: [], // No routes matched, bypass middleware completely
};
