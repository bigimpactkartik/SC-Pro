export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
  },
  DASHBOARD: {
    METRICS: "/api/dashboard/metrics",
    STUDENT_STATUS: "/api/dashboard/student-status",
  },
  STUDENTS: {
    LIST: "/api/students",
    DETAIL: (id: number) => `/api/students/${id}`,
    CREATE: "/api/students",
  },
  COURSES: {
    LIST: "/api/courses",
    DETAIL: (id: number) => `/api/courses/${id}/details`,
    VERSIONS: (id: number) => `/api/courses/${id}/versions`,
    CREATE: "/api/courses",
    EDIT: (id: number) => `/api/courses/${id}/edit`,
    PUBLISH_VERSION: (id: number) => `/api/courses/${id}/publish-new-version`,
  },
  ENROLLMENTS: {
    CREATE: "/api/enrollments",
  },
} as const

export const STATUS_COLORS = {
  ACTIVE: "bg-green-500 shadow-green-500/50",
  INACTIVE: "bg-red-500 shadow-red-500/50",
  PENDING: "bg-yellow-500 shadow-yellow-500/50",
  SUSPENDED: "bg-orange-500 shadow-orange-500/50",
  NEW: "bg-blue-500 shadow-blue-500/50",
  IN_PROGRESS: "bg-yellow-500 shadow-yellow-500/50",
  STUCK: "bg-red-500 shadow-red-500/50",
  COMPLETED: "bg-green-500 shadow-green-500/50",
} as const

export const TASK_TYPES = {
  MANDATORY: "mandatory",
  BONUS: "bonus",
  OPTIONAL: "optional",
} as const
