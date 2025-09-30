"use client"

import { useState, useEffect, useCallback } from "react"
import type { CoachData } from "../types/auth"

// Utility function to validate JWT token expiration
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  } catch (error) {
    console.error("Error parsing token:", error)
    return true
  }
}

// Utility function to attempt token refresh
const attemptTokenRefresh = async (): Promise<boolean> => {
  const refreshToken = localStorage.getItem("refresh_token")
  if (!refreshToken) return false

  try {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    const contentType = response.headers.get("content-type")
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text()
      console.error("Token refresh received non-JSON response:", text.substring(0, 200))
      return false
    }

    if (response.ok) {
      const data = await response.json()
      localStorage.setItem("access_token", data.access_token)
      return true
    } else {
      const errorData = await response.json()
      console.error("Token refresh failed:", errorData.message || `HTTP ${response.status}`)
      return false
    }
  } catch (error) {
    console.error("Token refresh failed:", error)
    return false
  }
}

// Utility function to clear auth data and redirect
const clearAuthAndRedirect = () => {
  localStorage.removeItem("access_token")
  localStorage.removeItem("refresh_token")
  localStorage.removeItem("coach_data")
  window.location.href = "/"
}

export const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [coachData, setCoachData] = useState<CoachData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Function to validate current session
  const validateSession = useCallback(async () => {
    const accessToken = localStorage.getItem("access_token")
    const storedCoachData = localStorage.getItem("coach_data")

    if (!accessToken || !storedCoachData) {
      setIsLoading(false)
      return
    }

    // Check if token is expired
    if (isTokenExpired(accessToken)) {
      console.log("[v0] Access token expired, attempting refresh...")

      const refreshSuccess = await attemptTokenRefresh()
      if (!refreshSuccess) {
        console.log("[v0] Token refresh failed, redirecting to login...")
        clearAuthAndRedirect()
        return
      }
      console.log("[v0] Token refreshed successfully")
    }

    try {
      setCoachData(JSON.parse(storedCoachData))
      setIsLoggedIn(true)
    } catch (error) {
      console.error("Error parsing stored coach data:", error)
      clearAuthAndRedirect()
      return
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    validateSession()

    const intervalId = setInterval(
      async () => {
        const accessToken = localStorage.getItem("access_token")
        if (accessToken && isTokenExpired(accessToken)) {
          console.log("[v0] Periodic check: token expired, attempting refresh...")
          const refreshSuccess = await attemptTokenRefresh()
          if (!refreshSuccess) {
            console.log("[v0] Periodic refresh failed, redirecting to login...")
            clearAuthAndRedirect()
          }
        }
      },
      5 * 60 * 1000,
    ) // 5 minutes

    return () => clearInterval(intervalId)
  }, [validateSession])

  const handleLogin = async (email: string, password: string) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const contentType = response.headers.get("content-type")
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text()
      console.error("Received non-JSON response:", text.substring(0, 200))
      throw new Error("Server error: Expected JSON response but received HTML. Please check if the API route exists.")
    }

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`)
    }

    localStorage.setItem("access_token", data.access_token)
    localStorage.setItem("refresh_token", data.refresh_token)
    localStorage.setItem("coach_data", JSON.stringify(data.coach))

    setCoachData(data.coach)
    setIsLoggedIn(true)

    return data
  }

  const handleLogout = () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("coach_data")
    setCoachData(null)
    setIsLoggedIn(false)
    window.location.href = "/"
  }

  const checkTokenValidity = useCallback(async (): Promise<boolean> => {
    const accessToken = localStorage.getItem("access_token")
    if (!accessToken) return false

    if (isTokenExpired(accessToken)) {
      const refreshSuccess = await attemptTokenRefresh()
      if (!refreshSuccess) {
        clearAuthAndRedirect()
        return false
      }
    }
    return true
  }, [])

  return {
    isLoggedIn,
    coachData,
    isLoading,
    handleLogin,
    handleLogout,
    checkTokenValidity, // Exposed token validation method
  }
}
