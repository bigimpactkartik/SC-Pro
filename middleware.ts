import { type NextRequest, NextResponse } from "next/server"

// Utility function to validate JWT token expiration
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  } catch (error) {
    return true
  }
}

// Define public routes that don't require authentication
const publicRoutes = ["/", "/api/auth/login", "/api/auth/refresh", "/api/auth/signup"]

// Define API routes that should be protected
const protectedApiRoutes = ["/api/dashboard", "/api/students", "/api/courses", "/api/enrollments"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // Check for authentication token
  const accessToken =
    request.cookies.get("access_token")?.value || request.headers.get("authorization")?.replace("Bearer ", "")

  // If no token found, redirect to login for protected routes
  if (!accessToken) {
    // For API routes, return 401
    if (protectedApiRoutes.some((route) => pathname.startsWith(route))) {
      return new NextResponse(JSON.stringify({ message: "Authentication required" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    }

    // For page routes, redirect to login
    const loginUrl = new URL("/", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Validate token expiration
  if (isTokenExpired(accessToken)) {
    // For API routes, return 401 to trigger refresh
    if (protectedApiRoutes.some((route) => pathname.startsWith(route))) {
      return new NextResponse(JSON.stringify({ message: "Token expired" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    }

    // For page routes, redirect to login
    const loginUrl = new URL("/", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Token is valid, continue
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
