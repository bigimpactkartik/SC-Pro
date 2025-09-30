import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export interface AuthUser {
  id: number
  name: string
  email: string
}

// Server-side function to get current user from cookies
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = cookies()
  const accessToken = cookieStore.get("access_token")?.value

  if (!accessToken) {
    return null
  }

  try {
    // Validate token with backend
    const response = await fetch(`${process.env.BACKEND_URL}/api/auth/validate`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      return null
    }

    const userData = await response.json()
    return userData.user
  } catch (error) {
    console.error("Error validating user:", error)
    return null
  }
}

// Server-side function to require authentication
export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/")
  }

  return user
}

// Utility to set auth cookies (for use in API routes)
export function setAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = cookies()

  // Set secure, httpOnly cookies for tokens
  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })

  cookieStore.set("refresh_token", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })
}

// Utility to clear auth cookies
export function clearAuthCookies() {
  const cookieStore = cookies()

  cookieStore.delete("access_token")
  cookieStore.delete("refresh_token")
}
