"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Users, Plus, Activity, AlertCircle, Sparkles, Award, Eye, X, BookOpen } from "lucide-react"
import type { StudentStatus, ApiStudent, NewStudentData } from "../../types/student"
import type { CourseVersion } from "../../types/course"
import { useApi } from "../../hooks/useApi"
import { getStatusColor, showToast } from "../../lib/utils"
import { ViewStudentModal } from "./ViewStudentModal"

export function StudentsTabWithStatus() {
  const [studentStatus, setStudentStatus] = useState<StudentStatus | null>(null)
  const [students, setStudents] = useState<ApiStudent[]>([])
  const [statusLoading, setStatusLoading] = useState(true)
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [studentsError, setStudentsError] = useState<string | null>(null)
  const [showAddStudentModal, setShowAddStudentModal] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null)
  const [activeCourses, setActiveCourses] = useState<CourseVersion[]>([])
  const [newStudentForm, setNewStudentForm] = useState<NewStudentData>({
    name: "",
    email: "",
    phone: "",
    course_ids: [],
  })
  const [addingStudent, setAddingStudent] = useState(false)
  const [addStudentError, setAddStudentError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "in_progress" | "stuck" | "completed">("all")

  const { request } = useApi()

  useEffect(() => {
    fetchStudentStatus()
    fetchStudents()
    fetchActiveCourses()
  }, [])

  const fetchStudentStatus = async () => {
    try {
      setStatusLoading(true)
      setStatusError(null)
      const data = await request("/api/dashboard/student-status") // this api is used to get the student status
      setStudentStatus(data)
    } catch (err) {
      console.error("Error fetching student status:", err)
      setStatusError(err instanceof Error ? err.message : "Failed to fetch student status")
    } finally {
      setStatusLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      setStudentsLoading(true)
      setStudentsError(null)
      const data = await request("/api/students") // this api is used to get the students
      setStudents(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error fetching students:", err)
      setStudentsError(err instanceof Error ? err.message : "Failed to fetch students")
    } finally {
      setStudentsLoading(false)
    }
  }

  const fetchActiveCourses = async () => {
    try {
      // First fetch all courses
      const coursesData = await request("/api/courses") // this api is used to get the courses
      const courses = Array.isArray(coursesData) ? coursesData : []

      // Then fetch versions for each course and filter active ones
      const allActiveVersions: CourseVersion[] = []

      for (const course of courses) {
        try {
          const versionData = await request(`/api/courses/${course.id}/versions`) // this api is used to get the versions of the course
          const activeVersions = versionData.versions
            .filter((v: any) => v.is_active)
            .map((v: any) => ({
              ...v,
              course_id: course.id,
              course_title: course.title,
            }))
          allActiveVersions.push(...activeVersions)
        } catch (versionError) {
          console.error(`Error fetching versions for course ${course.id}:`, versionError)
        }
      }

      setActiveCourses(allActiveVersions)
    } catch (err) {
      console.error("Error fetching active courses:", err)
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
      setAddStudentError("Name, email, and phone are required")
      return
    }

    try {
      setAddingStudent(true)
      setAddStudentError(null)

      const studentData = {
        name: newStudentForm.name.trim(),
        email: newStudentForm.email.trim(),
        phone: newStudentForm.phone.trim(),
        course_ids: newStudentForm.course_ids,
      }

      await request("/api/students", {
        method: "POST",
        body: JSON.stringify(studentData),
      })

      showToast(`Student "${newStudentForm.name}" has been successfully enrolled!`)

      setNewStudentForm({ name: "", email: "", phone: "", course_ids: [] })
      setShowAddStudentModal(false)

      // Refresh the students list and status
      fetchStudents()
      fetchStudentStatus()
    } catch (err) {
      console.error("Error adding student:", err)
      setAddStudentError(err instanceof Error ? err.message : "Failed to add student")
    } finally {
      setAddingStudent(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "all":
        return Users
      case "new":
        return Sparkles
      case "in_progress":
        return Activity
      case "stuck":
        return AlertCircle
      case "completed":
        return Award
      default:
        return Users
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "all":
        return "All Students"
      case "new":
        return "New"
      case "in_progress":
        return "In Progress"
      case "stuck":
        return "Stuck"
      case "completed":
        return "Completed"
      default:
        return status
    }
  }

  // Custom theming for status cards: icon color + underline gradient
  const getStatusTheme = (status: string) => {
    // Normalize to match keys like "in_progress" vs "in progress"
    const key = String(status).toLowerCase().replace(/\s+/g, "_")
    // Inspired by DashboardMetrics color system (soft bg + vivid gradient)
    switch (key) {
      case "all":
        return { icon: "text-blue-400", soft: "bg-blue-500/20", gradient: "from-blue-500 to-cyan-500" }
      case "new":
        return { icon: "text-purple-400", soft: "bg-purple-500/20", gradient: "from-purple-500 to-pink-500" }
      case "in_progress":
        // Pure yellow styling for icon + underline
        return { icon: "text-yellow-400", soft: "bg-yellow-500/20", gradient: "from-yellow-400 to-yellow-600" }
      case "stuck":
        return { icon: "text-orange-400", soft: "bg-orange-500/20", gradient: "from-orange-500 to-red-500" }
      case "completed":
        // Make icon match the green underline
        return { icon: "text-green-400", soft: "bg-green-500/20", gradient: "from-green-500 to-emerald-500" }
      default:
        return { icon: "text-blue-400", soft: "bg-blue-500/20", gradient: "from-blue-500 to-cyan-500" }
    }
  }

  const getStudentStatusColor = (status: string) => {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Students</h1>
          <p className="text-blue-200 mt-1">Manage and monitor your student's progress</p>
        </div>
        <div className="flex items-center space-x-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              fetchStudentStatus()
              fetchStudents()
            }}
            className="flex items-center px-4 py-2 bg-blue-500/20 text-blue-300 rounded-xl hover:bg-blue-500/30 transition-all duration-300"
          >
            <Activity className="w-4 h-4 mr-2" />
            Refresh
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddStudentModal(true)}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Student
          </motion.button>
        </div>
      </div>

      {statusLoading ? (
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-4">
              <div className="animate-pulse">
                <div className="w-8 h-8 bg-white/20 rounded-lg mb-3"></div>
                <div className="h-6 bg-white/20 rounded mb-2"></div>
                <div className="h-4 bg-white/20 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : statusError ? (
        <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Error Loading Student Status</h3>
            <p className="text-red-200 mb-4">{statusError}</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchStudentStatus}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300"
            >
              Try Again
            </motion.button>
          </div>
        </div>
      ) : studentStatus ? (
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(studentStatus).map(([status, count], index) => {
            const StatusIcon = getStatusIcon(status)
            const theme = getStatusTheme(status)
            return (
              <motion.div
                key={status}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02, y: -2 }}
                onClick={() => setStatusFilter(status as any)}
                className={`bg-white/10 backdrop-blur-lg rounded-xl border p-4 hover:border-white/40 transition-all duration-300 cursor-pointer ${
                  statusFilter === status ? "border-blue-400/60" : "border-white/20"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${theme.soft}`}>
                    <StatusIcon className={`w-5 h-5 ${theme.icon}`} />
                  </div>
                </div>
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                    className="text-2xl font-bold text-white mb-1"
                  >
                    {count}
                  </motion.div>
                  <div className="text-blue-200 text-sm font-medium">{getStatusLabel(status)}</div>
                </div>
                <div className="mt-3">
                  <div className={`h-1 bg-gradient-to-r ${theme.gradient} rounded-full`}></div>
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">{getStatusLabel(statusFilter)}</h2>
          {statusFilter !== "all" && (
            <button
              onClick={() => setStatusFilter("all")}
              className="text-blue-300 hover:text-white text-sm underline"
            >
              Show All
            </button>
          )}
        </div>

        {studentsLoading ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
            <div className="flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
              <span className="text-white text-lg">Loading students...</span>
            </div>
          </div>
        ) : studentsError ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Error Loading Students</h3>
              <p className="text-red-200 mb-4">{studentsError}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchStudents}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300"
              >
                Try Again
              </motion.button>
            </div>
          </div>
        ) : students.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-12 text-center">
            <Users className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-white mb-2">No students found</h3>
            <p className="text-blue-200 mb-4">Add your first student to get started</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddStudentModal(true)}
              className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg mx-auto"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Student
            </motion.button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students
              .filter((s) => {
                if (statusFilter === "all") return true
                const normalized = String(s.status).toLowerCase().replace(" ", "_")
                return normalized === statusFilter
              })
              .map((student, index) => (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white ${getStudentStatusColor(student.status)} shadow-lg`}
                  >
                    {student.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-1">{student.name}</h3>
                <p className="text-blue-200 mb-4">{student.email}</p>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-200">ID: {student.id}</span>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedStudentId(student.id)}
                    className="p-2 bg-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/30 hover:text-blue-300 transition-all duration-300"
                    title="View Student Details"
                  >
                    <Eye className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedStudentId !== null && (
          <ViewStudentModal
            show={true}
            onClose={() => setSelectedStudentId(null)}
            studentId={selectedStudentId}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddStudentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddStudentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Add New Student</h2>
                <button
                  onClick={() => setShowAddStudentModal(false)}
                  className="text-blue-200 hover:text-white transition-colors duration-300"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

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
                  {activeCourses.length === 0 ? (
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

                {addStudentError && (
                  <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                    {addStudentError}
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="flex-1 p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all duration-300"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={addingStudent}
                    className="flex-1 p-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
