const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  } catch (error) {
    return true
  }
}

export const getAuthHeaders = () => {
  const accessToken = localStorage.getItem("access_token")
  if (!accessToken || isTokenExpired(accessToken)) {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("coach_data")
    window.location.href = "/"
    throw new Error("Session expired")
  }

  return {
    "ngrok-skip-browser-warning": "true",
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  }
}

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...options.headers,
      },
    })

    if (!response.ok && (response.status === 401 || response.status === 403)) {
      console.log("[v0] Auth error in apiRequest, redirecting...")
      localStorage.removeItem("access_token")
      localStorage.removeItem("refresh_token")
      localStorage.removeItem("coach_data")
      window.location.href = "/"
      throw new Error("Session expired")
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    if (error instanceof Error && error.message.includes("Session expired")) {
      return null
    }
    console.error("API request failed:", error)
    throw error
  }
}
