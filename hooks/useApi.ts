"use client"

import { useState } from "react"
import { apiRequest } from "../lib/api"

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const request = async (endpoint: string, options: RequestInit = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiRequest(endpoint, options)
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred"
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { request, loading, error, setError }
}
