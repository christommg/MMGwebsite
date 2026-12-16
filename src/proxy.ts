import { NextResponse, type NextRequest } from 'next/server'

/**
 * Keep WordPress-style URLs: every page URL ends in a slash (/web-development/).
 * API routes, the admin panel, Next.js internals and files are left untouched.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (
    pathname === '/' ||
    pathname.endsWith('/') ||
    /\.[a-z0-9]+$/i.test(pathname) ||
    /^\/(api|admin|_next|next)(\/|$)/.test(pathname)
  ) {
    return NextResponse.next()
  }
  // Build the URL by hand: NextURL would strip the slash again.
  const url = new URL(`${pathname}/${req.nextUrl.search}`, req.url)
  return new NextResponse(null, { status: 308, headers: { Location: url.toString() } })
}

export const config = {
  matcher: ['/((?!api|admin|_next|next/).*)'],
}
