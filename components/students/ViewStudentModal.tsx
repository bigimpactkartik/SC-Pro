"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  AlertCircle,
  User,
  Phone,
  Award,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Trophy,
  BarChart3,
  ClipboardList,
  MessageCircle,
  RotateCcw,
} from "lucide-react" // Added RotateCcw icon
import type { StudentDetail } from "../../types/student"
import { Button } from "../ui/button" // Imported Button component
import { useToast } from "../../hooks/use-toast" // Imported useToast hook

interface ViewStudentModalProps {
  show: boolean
  onClose: () => void
  studentId: number | null
}

interface Course {
  id: number
  title: string
}

export function ViewStudentModal({ show, onClose, studentId }: ViewStudentModalProps) {
  const [studentDetail, setStudentDetail] = useState<StudentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"tasks" | "points" | "conversations">("tasks")
  const [showResetConfirmation, setShowResetConfirmation] = useState(false)
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([])
  const [selectedCourseIds, setSelectedCourseIds] = useState<number[]>([])
  const [resetLoading, setResetLoading] = useState(false)

  const { toast } = useToast() // Initialize useToast

  useEffect(() => {
    if (show && studentId) {
      fetchStudentDetails()
    }
  }, [show, studentId])

  const fetchStudentDetails = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students/${studentId}`, {
        // this api is used to get the student details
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
      setStudentDetail(data)
    } catch (err) {
      console.error("[v0] Error fetching student details:", err) // Added debug log
      setError(err instanceof Error ? err.message : "Failed to fetch student details")
    } finally {
      setLoading(false)
    }
  }

  const fetchEnrolledCourses = async () => {
    if (!studentId) return
    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/students/${studentId}/courses`, {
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
      const mappedCourses: Course[] = (Array.isArray(data) ? data : []).map((item: any) => ({
        id: item.course_id ?? item.id,
        title: item.course?.title ?? item.title ?? `Course ${item.course_id ?? item.id}`,
      }))
      setEnrolledCourses(mappedCourses)
      setSelectedCourseIds(mappedCourses.map((course: Course) => course.id)) // Select all by default
    } catch (err) {
      console.error("[v0] Error fetching enrolled courses:", err) // Added debug log
      toast({
        title: "Error",
        description: "Failed to fetch enrolled courses.",
        variant: "destructive",
      })
    }
  }

  const handleResetStudent = async () => {
    if (!studentId || selectedCourseIds.length === 0) {
      toast({
        title: "Warning",
        description: "Please select at least one course to reset.",
        variant: "destructive",
      })
      return
    }

    setResetLoading(true)
    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const requests = selectedCourseIds.map(async (courseId) => {
        const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/reset-user?student_id=${encodeURIComponent(
          studentId as number,
        )}&course_id=${encodeURIComponent(courseId)}`
        const res = await fetch(url, {
          method: "DELETE",
          headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: `Bearer ${accessToken}`,
          },
        })
        if (!res.ok) {
          let detail = `HTTP error! status: ${res.status}`
          try {
            const errJson = await res.json()
            detail = errJson.detail || detail
          } catch {}
          throw new Error(detail)
        }
        return res
      })

      await Promise.all(requests)

      toast({
        title: "Success",
        description: "User reset successful.",
      })
      setShowResetConfirmation(false)
      onClose() // Close the modal after successful reset
    } catch (err) {
      console.error("[v0] Error resetting student:", err) // Added debug log
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to reset student.",
        variant: "destructive",
      })
    } finally {
      setResetLoading(false)
    }
  }

  const handleCourseSelection = (courseId: number) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId],
    )
  }

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Student Details</h2>
            <button
              onClick={onClose}
              className="text-blue-200 hover:text-white transition-colors duration-300 p-2 hover:bg-white/10 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
              <span className="text-white text-lg">Loading student details...</span>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Error Loading Student</h3>
              <p className="text-red-200 mb-4">{error}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchStudentDetails}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300"
              >
                Try Again
              </motion.button>
            </div>
          ) : studentDetail ? (
            <div className="space-y-6">
              {/* Header: Avatar + Name on left; Metrics on right */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Left: Identity */}
                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between space-x-4 mb-3">
                      {" "}
                      {/* Added justify-between to align button */}
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                          {studentDetail.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white">{studentDetail.name}</h3>
                          <p className="text-blue-200">{studentDetail.email}</p>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setShowResetConfirmation(true)
                          fetchEnrolledCourses()
                        }}
                        className="ml-auto" // Added ml-auto for right alignment
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset Student
                      </Button>
                    </div>

                    {/* Below name: status, phone, id/telegram */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium text-white w-fit ${
                          studentDetail.status === "active"
                            ? "bg-green-500/20 text-green-300"
                            : studentDetail.status === "inactive"
                              ? "bg-red-500/20 text-red-300"
                              : "bg-yellow-500/20 text-yellow-300"
                        }`}
                      >
                        {studentDetail.status}
                      </span>
                      <div className="flex items-center space-x-2 text-blue-200">
                        <Phone className="w-4 h-4" />
                        <span>{studentDetail.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-blue-200">
                        <User className="w-4 h-4" />
                        <span>ID: {studentDetail.id}</span>
                      </div>
                    </div>
                    {/* {studentDetail.telegram_id && (
                      
                    )} */}
                  </div>

                  {/* Right: Metrics */}
                  <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-white/5 rounded-lg p-4 text-center border border-white/10">
                      <Trophy className="w-6 h-6 mx-auto text-yellow-300 mb-2" />
                      <div className="text-2xl font-bold text-white">{studentDetail.reward_points}</div>
                      <div className="text-blue-200 text-xs mt-1">Reward Points</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-4 text-center border border-white/10">
                      <BarChart3 className="w-6 h-6 mx-auto text-green-300 mb-2" />
                      <div className="text-2xl font-bold text-white">{studentDetail.overall_progress}%</div>
                      <div className="text-blue-200 text-xs mt-1">Overall Progress</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-4 text-center border border-white/10">
                      <BookOpen className="w-6 h-6 mx-auto text-cyan-300 mb-2" />
                      <div className="text-2xl font-bold text-white">{studentDetail.courses_enrolled}</div>
                      <div className="text-blue-200 text-xs mt-1">Courses Enrolled</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-4 text-center border border-white/10">
                      <ClipboardList className="w-6 h-6 mx-auto text-violet-300 mb-2" />
                      <div className="text-2xl font-bold text-white">{studentDetail.task_assignments.length}</div>
                      <div className="text-blue-200 text-xs mt-1">Tasks Assigned</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1 bg-white/10 rounded-xl p-1 w-full">
                <button
                  onClick={() => setActiveTab("tasks")}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === "tasks"
                      ? "bg-blue-500 text-white"
                      : "text-blue-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="inline-flex items-center space-x-2">
                    <ClipboardList className="w-4 h-4" />
                    <span>Task Completion</span>
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("points")}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === "points"
                      ? "bg-blue-500 text-white"
                      : "text-blue-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="inline-flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>Points History</span>
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("conversations")}
                  className={`w-full px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === "conversations"
                      ? "bg-blue-500 text-white"
                      : "text-blue-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="inline-flex items-center space-x-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>Conversations</span>
                  </span>
                </button>
              </div>

              {/* Tab Panels */}
              <AnimatePresence mode="wait">
                {activeTab === "tasks" && (
                  <motion.div
                    key="tab-tasks"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <div className="space-y-4">
                      <h4 className="text-xl font-bold text-white flex items-center">
                        <BookOpen className="w-5 h-5 mr-2" />
                        Task Assignments
                      </h4>
                      {studentDetail.task_assignments.length === 0 ? (
                        <div className="bg-white/5 rounded-xl p-6 border border-white/10 text-center">
                          <BookOpen className="w-12 h-12 text-blue-400 mx-auto mb-4 opacity-50" />
                          <p className="text-blue-200">No task assignments yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {studentDetail.task_assignments.map((task) => (
                            <div key={task.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                              <div className="flex items-center justify-between mb-1">
                                <div>
                                  <h6 className="text-white font-medium">{task.task_title}</h6>
                                  <p className="text-blue-200 text-sm">{task.module_title}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                  {task.due_date && (
                                    <div className="text-right">
                                      <div className="text-blue-400 font-medium text-xs">Due</div>
                                      <div className="text-blue-300 text-xs">{new Date(task.due_date).toLocaleDateString()}</div>
                                    </div>
                                  )}
                                  {task.completed_at && (
                                    <div className="text-right">
                                      <div className="text-green-400 font-medium text-xs">Completed</div>
                                      <div className="text-green-300 text-xs">{new Date(task.completed_at).toLocaleDateString()}</div>
                                    </div>
                                  )}
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      task.status === "completed"
                                        ? "bg-green-500/20 text-green-300"
                                        : task.status === "in_progress"
                                          ? "bg-yellow-500/20 text-yellow-300"
                                          : "bg-red-500/20 text-red-300"
                                    }`}
                                  >
                                    {task.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === "conversations" && (
                  <motion.div
                    key="tab-conv"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <div className="space-y-4">
                      <h4 className="text-xl font-bold text-white flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2" />
                        Recent Conversations
                      </h4>
                      {studentDetail.recent_conversations.length === 0 ? (
                        <div className="bg-white/5 rounded-xl p-6 border border-white/10 text-center">
                          <MessageSquare className="w-12 h-12 text-blue-400 mx-auto mb-4 opacity-50" />
                          <p className="text-blue-200">No conversations yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {studentDetail.recent_conversations.map((conversation, index) => {
                            const isAgent = conversation.role?.toLowerCase() === "agent"
                            return (
                              <div key={index} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                                <div
                                  className={`max-w-[80%] ${isAgent ? "bg-blue-600/70 text-white" : "bg-white/10 text-white"} rounded-2xl px-4 py-3 border ${isAgent ? "border-blue-400/30" : "border-white/10"}`}
                                >
                                  <div
                                    className={`flex items-center ${isAgent ? "justify-end" : "justify-start"} mb-1`}
                                  >
                                    <span className="text-xs text-blue-200 capitalize">{conversation.role}</span>
                                    <span className={`text-[10px] ${isAgent ? "ml-2" : "ml-2"} text-blue-200`}>
                                      {new Date(conversation.created_at).toLocaleString()}
                                    </span>
                                  </div>
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{conversation.message}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === "points" && (
                  <motion.div
                    key="tab-points"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <div className="space-y-4">
                      <h4 className="text-xl font-bold text-white flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2" />
                        Points History
                      </h4>
                      {studentDetail.points_history.length === 0 ? (
                        <div className="bg-white/5 rounded-xl p-6 border border-white/10 text-center">
                          <Award className="w-12 h-12 text-blue-400 mx-auto mb-4 opacity-50" />
                          <p className="text-blue-200">No point transactions yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {studentDetail.points_history.map((transaction, index) => (
                            <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10">
                              <div className="flex items-center justify-between">
                                <span className="text-white font-medium">
                                  {(transaction as any).task_name ? (transaction as any).task_name : "Initial Bonus"}
                                </span>
                                <span
                                  className={`font-medium ${transaction.points > 0 ? "text-green-400" : "text-red-400"}`}
                                >
                                  {transaction.points > 0 ? "+" : ""}
                                  {transaction.points} points
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}
        </div>

        <AnimatePresence>
          {showResetConfirmation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowResetConfirmation(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 w-full max-w-md p-6 flex flex-col space-y-4"
              >
                <h3 className="text-xl font-bold text-white flex items-center">
                  <AlertCircle className="w-6 h-6 text-red-400 mr-2" />
                  Are you sure you want to reset this student?
                </h3>
                <p className="text-red-200">
                  Be cautious, resetting the user will delete all data including conversations, points history, and
                  reward points for the selected courses.
                </p>

                {enrolledCourses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-white font-medium">Select courses to reset:</p>
                    {enrolledCourses.map((course) => (
                      <label key={course.id} className="flex items-center space-x-2 text-blue-200">
                        <input
                          type="checkbox"
                          checked={selectedCourseIds.includes(course.id)}
                          onChange={() => handleCourseSelection(course.id)}
                          className="form-checkbox h-4 w-4 text-blue-500 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span>{course.title}</span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={() => setShowResetConfirmation(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleResetStudent}
                    disabled={resetLoading || selectedCourseIds.length === 0}
                  >
                    {resetLoading ? "Resetting..." : "Reset Anyway"}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
