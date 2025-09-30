import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message
  }
  if (typeof error === "string") {
    return error
  }
  if (error && typeof error === "object") {
    const errorObj = error as any
    if (errorObj.message) return errorObj.message
    if (errorObj.detail) return errorObj.detail
    if (errorObj.error) return errorObj.error
    try {
      return JSON.stringify(error)
    } catch {
      return "An unknown error occurred"
    }
  }
  return "An unknown error occurred"
}

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "active":
      return "bg-green-500 shadow-green-500/50"
    case "inactive":
      return "bg-red-500 shadow-red-500/50"
    case "pending":
      return "bg-yellow-500 shadow-yellow-500/50"
    case "suspended":
      return "bg-orange-500 shadow-orange-500/50"
    case "new":
      return "bg-blue-500 shadow-blue-500/50"
    case "in progress":
      return "bg-yellow-500 shadow-yellow-500/50"
    case "stuck":
      return "bg-red-500 shadow-red-500/50"
    case "completed":
      return "bg-green-500 shadow-green-500/50"
    default:
      return "bg-gray-500 shadow-gray-500/50"
  }
}

export const showToast = (message: string) => {
  const toast = document.createElement("div")
  toast.className =
    "fixed top-4 right-4 z-50 bg-green-500/90 backdrop-blur-lg text-white px-6 py-4 rounded-xl border border-green-400/50 shadow-lg"
  toast.innerHTML = `
    <div class="flex items-center space-x-3">
      <div class="w-6 h-6 bg-green-400 rounded-full flex items-center justify-center">
        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span class="font-medium">${message}</span>
    </div>
  `
  document.body.appendChild(toast)

  setTimeout(() => {
    document.body.removeChild(toast)
  }, 3000)
}
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
