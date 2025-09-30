// Utility function to validate JWT token expiration
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  } catch (error) {
    return true
  }
}

const clearAuthAndRedirect = () => {
  localStorage.removeItem("access_token")
  localStorage.removeItem("refresh_token")
  localStorage.removeItem("coach_data")
  window.location.href = "/"
}

const attemptTokenRefresh = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem("refresh_token")
  if (!refreshToken) return null

  try {
    const refreshResponse = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (refreshResponse.ok) {
      const refreshData = await refreshResponse.json()
      localStorage.setItem("access_token", refreshData.access_token)
      return refreshData.access_token
    }
  } catch (error) {
    console.error("Token refresh failed:", error)
  }

  return null
}

// Utility function for making authenticated API calls
export const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
  let accessToken = localStorage.getItem("access_token")

  if (!accessToken) {
    clearAuthAndRedirect()
    throw new Error("No authentication token found")
  }

  if (isTokenExpired(accessToken)) {
    console.log("[v0] Token expired, attempting refresh before request...")
    const newToken = await attemptTokenRefresh()
    if (!newToken) {
      console.log("[v0] Token refresh failed, redirecting to login...")
      clearAuthAndRedirect()
      throw new Error("Session expired")
    }
    accessToken = newToken
  }

  const defaultHeaders = {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
    Authorization: `Bearer ${accessToken}`,
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }

  try {
    let response = await fetch(url, config)

    if (!response.ok && (response.status === 401 || response.status === 403)) {
      console.log("[v0] Received auth error, attempting token refresh...")

      const newToken = await attemptTokenRefresh()
      if (newToken) {
        // Retry original request with new token
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${newToken}`,
        }
        response = await fetch(url, config)
      } else {
        console.log("[v0] Token refresh failed, redirecting silently...")
        clearAuthAndRedirect()
        return new Response(null, { status: 401 })
      }
    }

    // Check for non-ok responses after potential refresh
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`)
    }

    return response
  } catch (error) {
    if (error instanceof Error && error.message.includes("Session expired")) {
      return new Response(null, { status: 401 })
    }
    console.error("API request failed:", error)
    throw error
  }
}

// Helper function to get coach data from localStorage
export const getCoachData = () => {
  const coachData = localStorage.getItem("coach_data")
  return coachData ? JSON.parse(coachData) : null
}

export const isAuthenticated = () => {
  const accessToken = localStorage.getItem("access_token")
  if (!accessToken) return false

  // Check if token is expired
  if (isTokenExpired(accessToken)) {
    return false
  }

  return true
}

export const checkAuthStatus = async (): Promise<boolean> => {
  const accessToken = localStorage.getItem("access_token")
  if (!accessToken) return false

  if (isTokenExpired(accessToken)) {
    const newToken = await attemptTokenRefresh()
    if (!newToken) {
      clearAuthAndRedirect()
      return false
    }
  }

  return true
}
