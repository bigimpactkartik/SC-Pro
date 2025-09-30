import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Demo credentials check
    if (email === "demo@supercoach.ai" && password === "demo123") {
      // Return mock successful login response
      return NextResponse.json({
        access_token: "demo_access_token_12345",
        refresh_token: "demo_refresh_token_67890",
        coach: {
          id: 1,
          name: "Demo Coach",
          email: "demo@supercoach.ai",
        },
      })
    }

    // For other credentials, try the actual backend
    const backendUrl = process.env.BACKEND_URL || "https://supercoachapi-production.up.railway.app"

    const response = await fetch(`${backendUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ email, password }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ message: errorData.detail || "Login failed" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Login API error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
