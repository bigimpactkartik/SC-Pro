import type { CourseFormData, NewStudentData } from "../types/course"

export const validateCourseForm = (courseForm: CourseFormData): string | null => {
  if (!courseForm.title.trim()) {
    return "Course title is required"
  }

  if (!courseForm.description.trim()) {
    return "Course description is required"
  }

  if (courseForm.modules.length === 0) {
    return "At least one module is required"
  }

  for (let i = 0; i < courseForm.modules.length; i++) {
    const module = courseForm.modules[i]
    if (!module.title.trim()) {
      return `Module ${i + 1} title is required`
    }

    if (module.tasks.length === 0) {
      return `Module ${i + 1} must have at least one task`
    }

    for (let j = 0; j < module.tasks.length; j++) {
      const task = module.tasks[j]
      if (!task.title.trim()) {
        return `Task ${j + 1} in Module ${i + 1} title is required`
      }
    }
  }

  return null
}

export const validateStudentForm = (studentData: Partial<NewStudentData>): string | null => {
  if (!studentData.name?.trim()) {
    return "Student name is required"
  }

  if (!studentData.email?.trim()) {
    return "Email address is required"
  }

  if (!studentData.phone?.trim()) {
    return "Phone number is required"
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(studentData.email)) {
    return "Please enter a valid email address"
  }

  return null
}
