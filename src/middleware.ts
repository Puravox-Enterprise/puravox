import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const SESSION_COOKIE_NAME = 'puravox_session'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value)

  // Redirect /admin, /admin/ and /admin/login
  if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin/login') {
    if (!hasSessionCookie) {
      return NextResponse.redirect(new URL('/login?next=/admin/dashboard', request.url))
    }
    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }

  // Require session cookie on all protected /admin/* and /user/* routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/user')) {
    if (!hasSessionCookie) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/user/:path*'],
}
