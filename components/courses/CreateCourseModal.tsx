"use client"

import type React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, AlertCircle } from "lucide-react"
import type { CourseFormData } from "../../types/course"

interface CreateCourseModalProps {
  show: boolean
  onClose: () => void
  courseForm: CourseFormData
  setCourseForm: React.Dispatch<React.SetStateAction<CourseFormData>>
  handleCreateCourse: (e: React.FormEvent) => void
  isCreatingCourse: boolean
  courseError: string
  setCourseError: React.Dispatch<React.SetStateAction<string>>
}

export function CreateCourseModal({
  show,
  onClose,
  courseForm,
  setCourseForm,
  handleCreateCourse,
  isCreatingCourse,
  courseError,
  setCourseError,
}: CreateCourseModalProps) {
  const addModule = () => {
    setCourseForm((prev) => ({
      ...prev,
      modules: [...prev.modules, { title: "", tasks: [{ title: "" }] }],
    }))
  }

  const removeModule = (moduleIndex: number) => {
    setCourseForm((prev) => ({
      ...prev,
      modules: prev.modules.filter((_, index) => index !== moduleIndex),
    }))
  }

  const addTask = (moduleIndex: number) => {
    setCourseForm((prev) => ({
      ...prev,
      modules: prev.modules.map((module, index) =>
        index === moduleIndex ? { ...module, tasks: [...module.tasks, { title: "", task_type: "mandatory" }] } : module,
      ),
    }))
  }

  const removeTask = (moduleIndex: number, taskIndex: number) => {
    setCourseForm((prev) => ({
      ...prev,
      modules: prev.modules.map((module, index) =>
        index === moduleIndex ? { ...module, tasks: module.tasks.filter((_, tIndex) => tIndex !== taskIndex) } : module,
      ),
    }))
  }

  const updateModule = (moduleIndex: number, field: string, value: string) => {
    setCourseForm((prev) => ({
      ...prev,
      modules: prev.modules.map((module, index) => (index === moduleIndex ? { ...module, [field]: value } : module)),
    }))
  }

  const updateTask = (moduleIndex: number, taskIndex: number, field: string, value: string | number | string[]) => {
    setCourseForm((prev) => ({
      ...prev,
      modules: prev.modules.map((module, mIndex) =>
        mIndex === moduleIndex
          ? {
              ...module,
              tasks: module.tasks.map((task, tIndex) => (tIndex === taskIndex ? { ...task, [field]: value } : task)),
            }
          : module,
      ),
    }))
  }

  return (
    <AnimatePresence>
      {show && (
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
                <h2 className="text-2xl font-bold text-white">Create New Course</h2>
                <button
                  onClick={onClose}
                  className="text-blue-200 hover:text-white transition-colors duration-300 p-2 hover:bg-white/10 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleCreateCourse} className="space-y-6">
                {/* Course Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Course Information</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-blue-200 mb-2">Course Title *</label>
                      <input
                        type="text"
                        value={courseForm.title}
                        onChange={(e) => {
                          setCourseForm((prev) => ({ ...prev, title: e.target.value }))
                          if (courseError && courseError.includes("title")) {
                            setCourseError("")
                          }
                        }}
                        placeholder="Enter course title"
                        required
                        className={`w-full p-3 bg-white/10 border rounded-xl text-white placeholder-blue-200 focus:outline-none transition-all duration-300 ${
                          courseError && courseError.includes("title")
                            ? "border-red-500 focus:border-red-400"
                            : "border-white/30 focus:border-blue-400"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Description *</label>
                    <textarea
                      value={courseForm.description}
                      onChange={(e) => {
                        setCourseForm((prev) => ({ ...prev, description: e.target.value }))
                        if (courseError && courseError.includes("description")) {
                          setCourseError("")
                        }
                      }}
                      placeholder="Enter course description"
                      rows={3}
                      required
                      className={`w-full p-3 bg-white/10 border rounded-xl text-white placeholder-blue-200 focus:outline-none transition-all duration-300 resize-none ${
                        courseError && courseError.includes("description")
                          ? "border-red-500 focus:border-red-400"
                          : "border-white/30 focus:border-blue-400"
                      }`}
                    />
                  </div>
                </div>

                {/* Modules Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Modules & Tasks</h3>
                    <motion.button
                      type="button"
                      onClick={addModule}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center px-3 py-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-all duration-300"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Module
                    </motion.button>
                  </div>

                  {courseForm.modules.map((module, moduleIndex) => (
                    <div key={moduleIndex} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-white font-medium">Module {moduleIndex + 1}</h4>
                        {courseForm.modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeModule(moduleIndex)}
                            className="text-red-400 hover:text-red-300 transition-colors duration-300"
                          >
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
                          required
                          className="w-full p-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300"
                        />

                        {/* Tasks */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-blue-200">Tasks</span>
                            <button
                              type="button"
                              onClick={() => addTask(moduleIndex)}
                              className="text-xs text-blue-300 hover:text-blue-200 transition-colors duration-300"
                            >
                              + Add Task
                            </button>
                          </div>

                          {module.tasks.map((task, taskIndex) => (
                            <div key={taskIndex} className="bg-white/5 rounded-lg p-3 border border-white/10">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-blue-300">Task {taskIndex + 1}</span>
                                {module.tasks.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeTask(moduleIndex, taskIndex)}
                                    className="text-red-400 hover:text-red-300 transition-colors duration-300"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              <div className="space-y-3">
                                <input
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => updateTask(moduleIndex, taskIndex, "title", e.target.value)}
                                  placeholder="Task title"
                                  required
                                  className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                />

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                                    placeholder="Reward points"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  />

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
                                    placeholder="Penalty points"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  />

                                  <input
                                    type="number"
                                    value={task.delta_points || ""}
                                    onChange={(e) =>
                                      updateTask(
                                        moduleIndex,
                                        taskIndex,
                                        "delta_points",
                                        Number.parseInt(e.target.value) || 0,
                                      )
                                    }
                                    placeholder="Delta points"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <input
                                    type="string"
                                    value={task.effort || ""}
                                    onChange={(e) =>
                                      updateTask(
                                        moduleIndex,
                                        taskIndex,
                                        "effort",
                                        Number.parseInt(e.target.value) || 0,
                                      )
                                    }
                                    placeholder="Effort (1-10)"
                                    min="1"
                                    max="10"
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  />

                                  <select
                                    value={task.status || "active"}
                                    onChange={(e) => updateTask(moduleIndex, taskIndex, "status", e.target.value)}
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  >
                                    <option value="active" className="bg-slate-800">
                                      Active
                                    </option>
                                    <option value="inactive" className="bg-slate-800">
                                      Inactive
                                    </option>
                                  </select>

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
                                    placeholder="Time to complete (days)"
                                    min="0"
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <select
                                    value={task.task_type || "mandatory"}
                                    onChange={(e) => updateTask(moduleIndex, taskIndex, "task_type", e.target.value)}
                                    className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                  >
                                    <option value="mandatory" className="bg-slate-800">
                                      Mandatory
                                    </option>
                                    <option value="bonus" className="bg-slate-800">
                                      Bonus Task
                                    </option>
                                  </select>
                                </div>

                                <textarea
                                  value={task.description || ""}
                                  onChange={(e) => updateTask(moduleIndex, taskIndex, "description", e.target.value)}
                                  placeholder="Task description"
                                  rows={2}
                                  className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm resize-none"
                                />

                                <textarea
                                  value={task.content || ""}
                                  onChange={(e) => updateTask(moduleIndex, taskIndex, "content", e.target.value)}
                                  placeholder="Steps to complete the task"
                                  rows={3}
                                  className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm resize-none"
                                />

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
                                  placeholder="Video links (comma separated)"
                                  className="w-full p-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 transition-all duration-300 text-sm"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {courseError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center"
                  >
                    <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                    {courseError}
                  </motion.div>
                )}

                <div className="flex space-x-3 pt-4 border-t border-white/20">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={onClose}
                    className="flex-1 p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all duration-300"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isCreatingCourse}
                    className="flex-1 p-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreatingCourse ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Creating...
                      </div>
                    ) : (
                      "Create Course"
                    )}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
