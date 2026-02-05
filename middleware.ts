import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const locale = pathname.split('/')[1]
  const isAdminRoute = pathname.match(/\/(en|fr|rw)\/admin/)
  
  if (isAdminRoute) {
    const sessionCookie = request.cookies.get('ngo_session')
    
    if (!sessionCookie) {
      // Redirect to login page
      const loginUrl = new URL(`/${locale}/admin/login`, request.url)
      return NextResponse.redirect(loginUrl)
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}