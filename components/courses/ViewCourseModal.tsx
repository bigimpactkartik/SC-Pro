"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { X, AlertCircle } from "lucide-react"
import type { CourseDetail } from "../../types/course"

interface ViewCourseModalProps {
  show: boolean
  onClose: () => void
  courseId: number | null
}

export function ViewCourseModal({ show, onClose, courseId }: ViewCourseModalProps) {
  const [courseDetail, setCourseDetail] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (show && courseId) {
      fetchCourseDetails()
    }
  }, [show, courseId])

  const fetchCourseDetails = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${courseId}/details`, {   // use of this api is to get the details of the course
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
      setCourseDetail(data)
    } catch (err) {
      console.error("Error fetching course details:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch course details")
    } finally {
      setLoading(false)
    }
  }

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Course Details</h2>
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
              <span className="text-white text-lg">Loading course details...</span>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Error Loading Course</h3>
              <p className="text-red-200 mb-4">{error}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchCourseDetails}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300"
              >
                Try Again
              </motion.button>
            </div>
          ) : courseDetail ? (
            <div className="space-y-6">
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white">{courseDetail.title}</h3>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-blue-200 bg-white/10 px-3 py-1 rounded-full">
                      Version {courseDetail.version}
                    </span>
                    <span
                      className={`w-3 h-3 rounded-full ${courseDetail.is_active ? "bg-green-500" : "bg-gray-500"}`}
                    />
                  </div>
                </div>
                <p className="text-blue-200 mb-4">{courseDetail.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-white">{courseDetail.modules.length}</div>
                    <div className="text-blue-200 text-sm">Modules</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-white">
                      {courseDetail.modules.reduce((total, module) => total + module.tasks.length, 0)}
                    </div>
                    <div className="text-blue-200 text-sm">Total Tasks</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-white">
                      {courseDetail.is_active ? "Active" : "Inactive"}
                    </div>
                    <div className="text-blue-200 text-sm">Status</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white">Modules & Tasks</h4>
                {courseDetail.modules.map((module, moduleIndex) => (
                  <div key={module.id} className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <div className="flex items-center justify-between mb-4">
                      <h5 className="text-lg font-semibold text-white">
                        Module {moduleIndex + 1}: {module.title}
                      </h5>
                      <span className="text-sm text-blue-200 bg-white/10 px-2 py-1 rounded-full">
                        {module.tasks.length} tasks
                      </span>
                    </div>

                    <div className="space-y-3">
                      {module.tasks.map((task, taskIndex) => (
                        <div key={task.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                          <div className="flex items-start justify-between mb-2">
                            <h6 className="text-white font-medium">
                              Task {taskIndex + 1}: {task.title}
                            </h6>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                task.task_type === "mandatory"
                                  ? "bg-red-500/20 text-red-300"
                                  : task.task_type === "optional"
                                    ? "bg-yellow-500/20 text-yellow-300"
                                    : "bg-green-500/20 text-green-300"
                              }`}
                            >
                              {task.task_type}
                            </span>
                          </div>

                          {task.content && <p className="text-blue-200 text-sm mb-3">{task.content}</p>}

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            {task.reward_points && (
                              <div className="text-center">
                                <div className="text-green-400 font-medium">{task.reward_points}</div>
                                <div className="text-blue-300">Reward Points</div>
                              </div>
                            )}
                            {task.bonus_points && (
                              <div className="text-center">
                                <div className="text-yellow-400 font-medium">{task.bonus_points}</div>
                                <div className="text-blue-300">Bonus Points</div>
                              </div>
                            )}
                            {task.penalty_points && (
                              <div className="text-center">
                                <div className="text-red-400 font-medium">{task.penalty_points}</div>
                                <div className="text-blue-300">Penalty Points</div>
                              </div>
                            )}
                            {task.timetocomplete && (
                              <div className="text-center">
                                <div className="text-blue-400 font-medium">{task.timetocomplete}</div>
                                <div className="text-blue-300">Days to Complete</div>
                              </div>
                            )}
                          </div>

                          {task.video_links && task.video_links.length > 0 && (
                            <div className="mt-3">
                              <div className="text-blue-300 text-sm mb-2">Video Links:</div>
                              <div className="space-y-1">
                                {task.video_links.map((link, linkIndex) => (
                                  <a
                                    key={linkIndex}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block text-blue-400 hover:text-blue-300 text-sm underline"
                                  >
                                    Video {linkIndex + 1}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  )
}
