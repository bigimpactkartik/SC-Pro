export interface DashboardMetrics {
  live_courses: number
  total_students: number
  avg_progress: number
  need_help: number
}

export interface EnrollmentRequest {
  course_id: number
  student_ids: number[]
}

export interface RewardData {
  title: string
  description: string
  value: number
  reward_type: "task_completion" | "points_milestone" | "consecutive_task_completion"
  trigger_condition: {
    task_title?: string
    points_threshold?: number
    consecutive_tasks?: number
  }
  reward_content: {
    type: "video" | "document"
    url: string
    title?: string
  }
  course_id: number
}

export interface Reward {
  id: number
  title: string
  description: string
  value: number
  reward_type: string
  trigger_condition: any
  reward_content: any
  course_id: number
  created_at: string
  updated_at: string
}
