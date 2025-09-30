export interface ApiStudent {
  id: number
  name: string
  email: string
  status: string
}

export interface Student {
  id: number
  name: string
  email: string
  status: string
  progress: number
  lastActive: string
  courses: string[]
  completedTasks: number
  timeStudied: string
}

export interface TaskAssignment {
  id: number
  task_title: string
  status: string
  due_date: string | null
  completed_at: string | null
  module_title: string
}

export interface Conversation {
  role: string
  message: string
  created_at: string
}

export interface PointsHistory {
  transaction_type: string
  points: number
  task_id: number | null
}

export interface StudentDetail {
  id: number
  name: string
  email: string
  phone: string
  telegram_id: string | null
  reward_points: number
  overall_progress: number
  status: string
  courses_enrolled: number
  task_assignments: TaskAssignment[]
  recent_conversations: Conversation[]
  points_history: PointsHistory[]
}

export interface StudentStatus {
  all: number
  new: number
  in_progress: number
  stuck: number
  completed: number
}

export interface NewStudentData {
  name: string
  email: string
  phone: string
  course_ids: number[]
}
