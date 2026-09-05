import { NextResponse } from 'next/server';

// Auth is handled in localStorage on the client side.
// Each page component handles its own auth redirect via useEffect.
// This middleware only blocks _next and static files from route matching.
export function middleware(request) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)'],
};
