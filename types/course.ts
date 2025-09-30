export interface Course {
  id: number
  name: string
  description: string
  students: number
  progress: number
  version: string
}

export interface ApiCourse {
  title: string
  description: string
  id: number
  created_at: string
  is_active: boolean
  version_id: number
  version: number
  module_count: number
  student_count: number
  completion_rate: number
}

export interface ModuleData {
  title: string
  tasks: TaskData[]
}

export interface TaskData {
  title: string
  reward_points?: number
  penalty_points?: number
  delta_points?: number
  effort?:  string
  status?: string
  task_type?: string
  timetocomplete?: number
  content?: string        // Steps to complete the task
  description?: string    // Task description
  video_links?: string[]
}

export interface CourseFormData {
  title: string
  description: string
  version: number
  modules: ModuleData[]
}

export interface CourseDetail {
  id: number
  title: string
  description: string
  version: number
  is_active: boolean
  created_at: string
  modules: ModuleDetail[]
}

export interface ModuleDetail {
  id: number
  title: string
  order: number
  tasks: TaskDetail[]
}

export interface TaskDetail {
  id: number
  title: string
  content?: string        // Steps to complete the task
  description?: string    // Task description
  task_type: string
  reward_points?: number
  bonus_points?: number
  penalty_points?: number
  delta_points?: number
  effort?: string
  status?: string
  timetocomplete?: number
  video_links?: string[]
  order: number
}

export interface CourseVersion {
  id: number
  course_id: number
  version: number
  is_active: boolean
  course_title: string
  module_count: number
  task_count: number
}

export interface CourseVersionsResponse {
  versions: CourseVersion[]
}
