import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { refresh_token } = body

    // Handle demo refresh token
    if (refresh_token === "demo_refresh_token_67890") {
      return NextResponse.json({
        access_token: "demo_access_token_refreshed_12345",
      })
    }

    // For other tokens, try the actual backend
    const backendUrl = process.env.BACKEND_URL || "https://supercoachapi-production.up.railway.app"

    const response = await fetch(`${backendUrl}/api/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ refresh_token }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ message: errorData.detail || "Token refresh failed" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Refresh API error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
