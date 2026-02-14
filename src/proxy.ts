import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const session = request.cookies.get('session')?.value;
    const { pathname } = request.nextUrl;

    // Public paths
    if (pathname === '/login' || pathname === '/') {
        return NextResponse.next();
    }

    // PROTECTED PATHS
    if (!session) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
        const sessionData = JSON.parse(atob(session));
        const now = Date.now();

        // SPEC-IAM-03: Timeout absoluto de sesión (30 min)
        if (now > sessionData.expiresAt) {
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.delete('session');
            return response;
        }

        // Session is valid
        return NextResponse.next();
    } catch (e) {
        return NextResponse.redirect(new URL('/login', request.url));
    }
}

export const config = {
    matcher: ['/dashboard/:path*', '/settings/:path*'],
};
