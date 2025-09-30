"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { X, Plus, AlertCircle } from "lucide-react"
import type { CourseDetail, ModuleDetail, TaskDetail } from "../../types/course"

interface EditCourseModalProps {
  show: boolean
  onClose: () => void
  courseId: number | null
  onSuccessfulUpdate: () => void
}

export function EditCourseModal({ show, onClose, courseId, onSuccessfulUpdate }: EditCourseModalProps) {
  const [courseDetail, setCourseDetail] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // State for the new "Save Changes" button
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // State for the existing "Publish New Version" button
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)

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
      if (!accessToken) throw new Error("Authentication token not found.")
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${courseId}/details`, {    // use of this api is to get the details of the course
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: `Bearer ${accessToken}`,
        },
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to fetch course details")
      }
      const data = await response.json()
      setCourseDetail(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  // NEW: Handler function for the "Save Changes" button
  const handleSaveChanges = async () => {
    if (!courseDetail || !courseId) return

    setIsSaving(true)
    setSaveError(null)
    setPublishError(null) // Clear other potential errors

    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      // Construct the payload with course data
      const saveData = {
        title: courseDetail.title,
        description: courseDetail.description,
        modules: courseDetail.modules.map((module) => ({
          title: module.title,
          tasks: module.tasks.map((task) => ({
            title: task.title,
            content: task.content || "",
            task_type: task.task_type,
            reward_points: task.reward_points || 0,
            penalty_points: task.penalty_points || 0,
            timetocomplete: task.timetocomplete || 0,
            video_links: task.video_links || [],
          })),
        })),
      }

      // Call the new endpoint to edit the course
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${courseId}/edit`, {   // use of this api is to edit the course
        method: "PUT", // CHANGED: From "POST" to "PUT"
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(saveData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      showToast(`Course "${courseDetail.title}" saved successfully!`)
      onSuccessfulUpdate()
      onClose()
    } catch (err) {
      console.error("Error saving course changes:", err)
      setSaveError(err instanceof Error ? err.message : "Failed to save changes")
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublishNewVersion = async () => {
    if (!courseDetail || !courseId) return
    setIsPublishing(true)
    setPublishError(null)
    setSaveError(null) // Clear other potential errors
    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) throw new Error("Authentication token not found.")
      const publishData = {
        title: courseDetail.title,
        description: courseDetail.description,
        modules: courseDetail.modules.map((module) => ({
          title: module.title,
          tasks: module.tasks.map((task) => ({
            title: task.title,
            content: task.content || "",
            task_type: task.task_type,
            reward_points: task.reward_points || 0,
            penalty_points: task.penalty_points || 0,
            timetocomplete: task.timetocomplete || 0,
            video_links: task.video_links || [],
          })),
        })),
      }
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${courseId}/publish-new-version`,   // use of this api is to publish the new version of the course
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(publishData),
        },
      )
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to publish new version")
      }
      showToast(`New version of "${courseDetail.title}" published successfully!`)
      onSuccessfulUpdate()
      onClose()
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setIsPublishing(false)
    }
  }

  // All the update/add/remove functions remain the same...
  const updateCourseField = (field: keyof CourseDetail, value: any) => {
    setCourseDetail((prev) => (prev ? { ...prev, [field]: value } : null))
  }
  const updateModule = (moduleIndex: number, field: keyof ModuleDetail, value: any) => {
    setCourseDetail((prev) => {
      if (!prev) return null
      const updatedModules = [...prev.modules]
      updatedModules[moduleIndex] = { ...updatedModules[moduleIndex], [field]: value }
      return { ...prev, modules: updatedModules }
    })
  }
  const updateTask = (moduleIndex: number, taskIndex: number, field: keyof TaskDetail, value: any) => {
    setCourseDetail((prev) => {
      if (!prev) return null
      const updatedModules = [...prev.modules]
      const updatedTasks = [...updatedModules[moduleIndex].tasks]
      updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], [field]: value }
      updatedModules[moduleIndex] = { ...updatedModules[moduleIndex], tasks: updatedTasks }
      return { ...prev, modules: updatedModules }
    })
  }
  const addModule = () => {
    setCourseDetail((prev) => {
      if (!prev) return null
      const newModule: ModuleDetail = {
        id: Date.now(),
        title: "",
        order: prev.modules.length + 1,
        tasks: [{ id: Date.now() + 1, title: "", task_type: "mandatory", order: 1 }],
      }
      return { ...prev, modules: [...prev.modules, newModule] }
    })
  }
  const removeModule = (moduleIndex: number) => {
    setCourseDetail((prev) => {
      if (!prev || prev.modules.length <= 1) return prev
      const updatedModules = prev.modules.filter((_, index) => index !== moduleIndex)
      return { ...prev, modules: updatedModules }
    })
  }
  const addTask = (moduleIndex: number) => {
    setCourseDetail((prev) => {
      if (!prev) return null
      const updatedModules = [...prev.modules]
      const newTask: TaskDetail = {
        id: Date.now(),
        title: "",
        task_type: "mandatory",
        order: updatedModules[moduleIndex].tasks.length + 1,
      }
      updatedModules[moduleIndex].tasks.push(newTask)
      return { ...prev, modules: updatedModules }
    })
  }
  const removeTask = (moduleIndex: number, taskIndex: number) => {
    setCourseDetail((prev) => {
      if (!prev || prev.modules[moduleIndex].tasks.length <= 1) return prev
      const updatedModules = [...prev.modules]
      updatedModules[moduleIndex].tasks = updatedModules[moduleIndex].tasks.filter((_, index) => index !== taskIndex)
      return { ...prev, modules: updatedModules }
    })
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
        className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              Edit Course {courseDetail ? `- ${courseDetail.title}` : ""}
            </h2>
            <button onClick={onClose} className="text-blue-200 hover:text-white p-2 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-300">{error}</div>
          ) : courseDetail ? (
            <div className="space-y-6">
              {/* Course Info and Module/Task forms remain the same... */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Course Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Course Title *</label>
                    <input
                      type="text"
                      value={courseDetail.title}
                      onChange={(e) => updateCourseField("title", e.target.value)}
                      className="w-full p-3 bg-white/10 border border-white/30 rounded-xl text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Current Version</label>
                    <input
                      type="text"
                      value={`v${courseDetail.version}`}
                      disabled
                      className="w-full p-3 bg-white/5 border-white/20 rounded-xl text-white/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-blue-200 mb-2">Description *</label>
                  <textarea
                    value={courseDetail.description}
                    onChange={(e) => updateCourseField("description", e.target.value)}
                    rows={3}
                    className="w-full p-3 bg-white/10 border border-white/30 rounded-xl resize-none text-white"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-white">Modules & Tasks</h3>
                  <button
                    onClick={addModule}
                    className="flex items-center px-3 py-2 bg-blue-500/20 text-blue-300 rounded-lg"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Module
                  </button>
                </div>
                {courseDetail.modules.map((module, moduleIndex) => (
                  <div key={module.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-medium text-white">Module {moduleIndex + 1}</h4>
                      {courseDetail.modules.length > 1 && (
                        <button onClick={() => removeModule(moduleIndex)} className="text-red-400">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={module.title}
                        onChange={(e) => updateModule(moduleIndex, "title", e.target.value)}
                        placeholder="Module title"
                        className="w-full p-3 bg-white/10 border-white/30 rounded-lg text-white"
                      />
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-blue-200">Tasks</span>
                          <button onClick={() => addTask(moduleIndex)} className="text-xs text-blue-300">
                            + Add Task
                          </button>
                        </div>
                        {module.tasks.map((task, taskIndex) => (
                          <div key={task.id} className="bg-white/5 rounded-lg p-3 border border-white/10">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs text-blue-300">Task {taskIndex + 1}</span>
                              {module.tasks.length > 1 && (
                                <button onClick={() => removeTask(moduleIndex, taskIndex)} className="text-red-400">
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <div className="space-y-4">
                              <div>
                                <label className="block text-xs font-medium text-blue-200 mb-1">Task Title *</label>
                                <input
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => updateTask(moduleIndex, taskIndex, "title", e.target.value)}
                                  placeholder="Enter task title"
                                  className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-blue-200 mb-1">
                                  Content / Description
                                </label>
                                <textarea
                                  value={task.content || ""}
                                  onChange={(e) => updateTask(moduleIndex, taskIndex, "content", e.target.value)}
                                  placeholder="Enter task content"
                                  rows={2}
                                  className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm resize-none text-white"
                                />
                              </div>
                              <div className="grid md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-medium text-blue-200 mb-1">Reward Points</label>
                                  <input
                                    type="number"
                                    value={task.reward_points || ""}
                                    onChange={(e) =>
                                      updateTask(
                                        moduleIndex,
                                        taskIndex,
                                        "reward_points",
                                        Number.parseInt(e.target.value) || 0,
                                      )
                                    }
                                    placeholder="e.g., 10"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white "
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-blue-200 mb-1">Penalty Points</label>
                                  <input
                                    type="number"
                                    value={task.penalty_points || ""}
                                    onChange={(e) =>
                                      updateTask(
                                        moduleIndex,
                                        taskIndex,
                                        "penalty_points",
                                        Number.parseInt(e.target.value) || 0,
                                      )
                                    }
                                    placeholder="e.g., 5"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white"
                                  />
                                </div>
                              </div>
                              <div className="grid md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-medium text-blue-200 mb-1">Task Type</label>
                                  <select
                                    value={task.task_type}
                                    onChange={(e) => updateTask(moduleIndex, taskIndex, "task_type", e.target.value)}
                                    className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white"
                                  >
                                    <option value="mandatory" className="bg-slate-800">
                                      Mandatory
                                    </option>
                                    <option value="bonus" className="bg-slate-800">
                                      Bonus Task
                                    </option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-blue-200 mb-1">
                                    Time to Complete (Days)
                                  </label>
                                  <input
                                    type="number"
                                    value={task.timetocomplete || ""}
                                    onChange={(e) =>
                                      updateTask(
                                        moduleIndex,
                                        taskIndex,
                                        "timetocomplete",
                                        Number.parseInt(e.target.value) || 0,
                                      )
                                    }
                                    placeholder="e.g., 7"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-blue-200 mb-1">
                                  Video Links (comma-separated)
                                </label>
                                <input
                                  type="text"
                                  value={task.video_links?.join(", ") || ""}
                                  onChange={(e) =>
                                    updateTask(
                                      moduleIndex,
                                      taskIndex,
                                      "video_links",
                                      e.target.value
                                        .split(",")
                                        .map((link) => link.trim())
                                        .filter((link) => link),
                                    )
                                  }
                                  placeholder="https://..."
                                  className="w-full p-2 bg-white/10 border-white/30 rounded-lg text-sm text-white "
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* NEW: Error display for save action */}
              {(saveError || publishError) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center"
                >
                  <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                  {saveError || publishError}
                </motion.div>
              )}

              {/* UPDATED: Buttons in the footer */}
              <div className="flex space-x-3 pt-4 border-t border-white/20">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onClose}
                  className="p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all duration-300"
                >
                  Cancel
                </motion.button>

                {/* NEW: Save Changes Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleSaveChanges}
                  disabled={isSaving || isPublishing}
                  className="flex-1 p-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                        />
                      </svg>
                      Save Changes
                    </div>
                  )}
                </motion.button>

                {/* Existing Publish Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handlePublishNewVersion}
                  disabled={isPublishing || isSaving}
                  className="flex-1 p-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPublishing ? (
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Publishing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                      Publish New Version
                    </div>
                  )}
                </motion.button>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  )
}
