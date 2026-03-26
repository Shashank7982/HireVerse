import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized({ token, req }) {
        const { pathname } = req.nextUrl

        // Public routes — no auth needed
        const publicPaths = [
          '/api/auth',
          '/api/public',
          '/api/assessments/',
          '/api/ai-interview',   // AI interview proxy — public (candidates use it)
          '/sign-in',
          '/sign-up',
          '/forgot-password',
          '/reset-password',
          '/apply',
          '/assessment',
          '/ai-interview',       // AI interview pages — public (candidates)
          '/careers',
        ]
        if (publicPaths.some((p) => pathname.startsWith(p))) {
          return true
        }

        // All other API/dashboard routes require auth
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/api/:path*',
    '/dashboard/:path*',
    '/jobs/:path*',
    '/candidates/:path*',
    '/assessments/:path*',
    '/settings/:path*',
    '/interviews/:path*',
    '/pipeline/:path*',
    '/reports/:path*',
    '/send-links/:path*',
    '/bulk-actions/:path*',
    '/ai-insights/:path*',
    '/team/:path*',
    '/calendar/:path*',
    '/notifications/:path*',
    '/email-templates/:path*',
  ],
}
