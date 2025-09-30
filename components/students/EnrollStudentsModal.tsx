"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Users, AlertCircle, BookOpen } from "lucide-react"
import type { ApiStudent, CourseVersion, EnrollmentRequest, NewStudentData } from "../../types/student"

interface EnrollStudentsModalProps {
  show: boolean
  onClose: () => void
  courseId: number | null
}

export function EnrollStudentsModal({ show, onClose, courseId }: EnrollStudentsModalProps) {
  const [activeTab, setActiveTab] = useState<"enroll" | "add">("enroll")
  const [students, setStudents] = useState<ApiStudent[]>([])
  const [selectedStudents, setSelectedStudents] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [enrolling, setEnrolling] = useState(false)
  const [addingStudent, setAddingStudent] = useState(false)
  const [newStudentForm, setNewStudentForm] = useState<NewStudentData>({
    name: "",
    email: "",
    phone: "",
    course_ids: [],
  })
  const [activeCourses, setActiveCourses] = useState<CourseVersion[]>([])
  const [coursesLoading, setCoursesLoading] = useState(false)

  useEffect(() => {
    if (show) {
      fetchStudents()
      fetchActiveCourses()
    }
  }, [show])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students`, {   // this api is used to get the students
        method: "GET",
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setStudents(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error fetching students:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch students")
    } finally {
      setLoading(false)
    }
  }

  const fetchActiveCourses = async () => {
    try {
      setCoursesLoading(true)
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      // First fetch all courses
      const coursesResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses`, { // this api is used to get the courses
        method: "GET",
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!coursesResponse.ok) {
        throw new Error("Failed to fetch courses")
      }

      const coursesData = await coursesResponse.json()
      const courses = Array.isArray(coursesData) ? coursesData : []

      // Then fetch versions for each course and filter active ones
      const allActiveVersions: CourseVersion[] = []

      for (const course of courses) {
        try {
          const versionsResponse = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${course.id}/versions`, // this api is used to get the versions of the course
            {
              method: "GET",
              headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
            },
          )

          if (versionsResponse.ok) {
            const versionData: { versions: any[] } = await versionsResponse.json()
            const activeVersions = versionData.versions
              .filter((v) => v.is_active)
              .map((v) => ({
                ...v,
                course_id: course.id,
                course_title: course.title,
              }))
            allActiveVersions.push(...activeVersions)
          }
        } catch (versionError) {
          console.error(`Error fetching versions for course ${course.id}:`, versionError)
        }
      }

      setActiveCourses(allActiveVersions)
    } catch (err) {
      console.error("Error fetching active courses:", err)
    } finally {
      setCoursesLoading(false)
    }
  }

  const handleStudentSelection = (studentId: number) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    )
  }

  const handleEnrollStudents = async () => {
    if (!courseId || selectedStudents.length === 0) return

    try {
      setEnrolling(true)
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const enrollmentData: EnrollmentRequest = {
        course_id: courseId,
        student_ids: selectedStudents,
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/enrollments`, { // this api is used to enroll the students
        method: "POST",
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(enrollmentData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      showToast("Students enrolled successfully!")
      setSelectedStudents([])
      onClose()
    } catch (err) {
      console.error("Error enrolling students:", err)
      setError(err instanceof Error ? err.message : "Failed to enroll students")
    } finally {
      setEnrolling(false)
    }
  }

  const handleCourseSelection = (courseId: number) => {
    setNewStudentForm((prev) => ({
      ...prev,
      course_ids: prev.course_ids.includes(courseId)
        ? prev.course_ids.filter((id) => id !== courseId)
        : [...prev.course_ids, courseId],
    }))
  }

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newStudentForm.name.trim() || !newStudentForm.email.trim() || !newStudentForm.phone.trim()) {
      setError("Name, email, and phone are required")
      return
    }

    try {
      setAddingStudent(true)
      setError(null)

      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const studentData = {
        name: newStudentForm.name.trim(),
        email: newStudentForm.email.trim(),
        phone: newStudentForm.phone.trim(),
        course_ids: newStudentForm.course_ids,
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students`, { // this api is used to add the student
        method: "POST",
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(studentData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      showToast(`Student "${newStudentForm.name}" has been successfully enrolled!`)
      setNewStudentForm({ name: "", email: "", phone: "", course_ids: [] })
      fetchStudents()
      setActiveTab("enroll")
    } catch (err) {
      console.error("Error adding student:", err)
      setError(err instanceof Error ? err.message : "Failed to add student")
    } finally {
      setAddingStudent(false)
    }
  }

  const showToast = (message: string) => {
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

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Manage Students</h2>
            <button
              onClick={onClose}
              className="text-blue-200 hover:text-white transition-colors duration-300 p-2 hover:bg-white/10 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex border-b border-white/20 bg-white/5">
          <button
            onClick={() => setActiveTab("enroll")}
            className={`flex-1 py-4 px-6 font-medium transition-all duration-300 ${
              activeTab === "enroll"
                ? "text-blue-400 border-b-2 border-blue-400 bg-white/10"
                : "text-blue-200 hover:text-white hover:bg-white/5"
            }`}
          >
            Add Enrollment
          </button>
          <button
            onClick={() => setActiveTab("add")}
            className={`flex-1 py-4 px-6 font-medium transition-all duration-300 ${
              activeTab === "add"
                ? "text-blue-400 border-b-2 border-blue-400 bg-white/10"
                : "text-blue-200 hover:text-white hover:bg-white/5"
            }`}
          >
            Add Students
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === "enroll" ? (
              <motion.div
                key="enroll"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Select Students to Enroll</h3>

                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
                    <span className="text-white">Loading students...</span>
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <p className="text-red-200 mb-4">{error}</p>
                    <button
                      onClick={fetchStudents}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300"
                    >
                      Try Again
                    </button>
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-blue-400 mx-auto mb-4 opacity-50" />
                    <p className="text-blue-200">No students available</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all duration-300"
                      >
                        <input
                          type="checkbox"
                          id={`student-${student.id}`}
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleStudentSelection(student.id)}
                          className="w-4 h-4 text-blue-600 bg-white/10 border-white/30 rounded focus:ring-blue-500 focus:ring-2"
                        />
                        <label htmlFor={`student-${student.id}`} className="ml-3 flex-1 cursor-pointer">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                              {student.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-white font-medium">{student.name}</div>
                              <div className="text-blue-200 text-sm">{student.email}</div>
                            </div>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                )}

                {selectedStudents.length > 0 && (
                  <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <p className="text-blue-200 text-sm mb-2">
                      {selectedStudents.length} student{selectedStudents.length > 1 ? "s" : ""} selected
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleEnrollStudents}
                      disabled={enrolling}
                      className="w-full p-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrolling ? (
                        <div className="flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Enrolling...
                        </div>
                      ) : (
                        `Enroll ${selectedStudents.length} Student${selectedStudents.length > 1 ? "s" : ""}`
                      )}
                    </motion.button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="add"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Add New Student</h3>

                <form onSubmit={handleAddStudent} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Student Name *</label>
                    <input
                      type="text"
                      value={newStudentForm.name}
                      onChange={(e) => setNewStudentForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter student name"
                      required
                      className="w-full p-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Email Address *</label>
                    <input
                      type="email"
                      value={newStudentForm.email}
                      onChange={(e) => setNewStudentForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="Enter email address"
                      required
                      className="w-full p-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={newStudentForm.phone}
                      onChange={(e) => setNewStudentForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="Enter phone number"
                      required
                      className="w-full p-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Select Courses (Optional)</label>
                    {coursesLoading ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mr-2" />
                        <span className="text-blue-200 text-sm">Loading courses...</span>
                      </div>
                    ) : activeCourses.length === 0 ? (
                      <div className="text-center py-4">
                        <BookOpen className="w-8 h-8 text-blue-400 mx-auto mb-2 opacity-50" />
                        <p className="text-blue-200 text-sm">No active courses available</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {activeCourses.map((course) => (
                          <div
                            key={course.course_id}
                            className="flex items-center p-2 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all duration-300"
                          >
                            <input
                              type="checkbox"
                              id={`course-${course.course_id}`}
                              checked={newStudentForm.course_ids.includes(course.course_id)}
                              onChange={() => handleCourseSelection(course.course_id)}
                              className="w-4 h-4 text-blue-600 bg-white/10 border-white/30 rounded focus:ring-blue-500 focus:ring-2"
                            />
                            <label htmlFor={`course-${course.course_id}`} className="ml-3 flex-1 cursor-pointer">
                              <div className="text-white font-medium text-sm">{course.course_title}</div>
                              <div className="text-blue-200 text-xs">Version {course.version}</div>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                      {error}
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={addingStudent}
                    className="w-full p-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {addingStudent ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Adding Student...
                      </div>
                    ) : (
                      "Add Student"
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
