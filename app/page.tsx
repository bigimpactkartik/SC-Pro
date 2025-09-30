"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Brain, BookOpen, Users, Home, X, AlertCircle, Zap, Target, Sparkles } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import { DashboardHome } from "../components/dashboard/DashboardHome"
import { CoursesTab } from "../components/courses/CoursesTab"
import { StudentsTabWithStatus } from "../components/students/StudentsTabWithStatus"
import { CreateCourseModal } from "../components/courses/CreateCourseModal"
import { EnrollStudentsModal } from "../components/students/EnrollStudentsModal"
import { EditCourseModal } from "../components/courses/EditCourseModal"
import { ViewCourseModal } from "../components/courses/ViewCourseModal"
import type { CourseFormData } from "../types/course"
import { getErrorMessage } from "../lib/utils"
import { makeAuthenticatedRequest } from "../api"

export default function SuperCoachAI() {
  const { isLoggedIn, coachData, isLoading, handleLogin, handleLogout, checkTokenValidity } = useAuth()
  const [activeTab, setActiveTab] = useState("home")
  const [authTab, setAuthTab] = useState("login")
  const [showAddCourseModal, setShowAddCourseModal] = useState(false)
  const [showEnrollStudentsModal, setShowEnrollStudentsModal] = useState(false)
  const [showEditCourseModal, setShowEditCourseModal] = useState(false)
  const [showViewCourseModal, setShowViewCourseModal] = useState(false)
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null)
  const [loginForm, setLoginForm] = useState({ email: "", password: "" })
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "", phone: "" })
  const [authError, setAuthError] = useState("")
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  const [showDemoInfo, setShowDemoInfo] = useState(false)

  const [courseForm, setCourseForm] = useState<CourseFormData>({
    title: "",
    description: "",
    version: 1,
    modules: [{ title: "", tasks: [{ title: "", task_type: "mandatory" }] }],
  })
  const [isCreatingCourse, setIsCreatingCourse] = useState(false)
  const [courseError, setCourseError] = useState("")

  useEffect(() => {
    if (isLoggedIn) {
      checkTokenValidity()
    }
  }, [isLoggedIn, checkTokenValidity])

  useEffect(() => {
    if (!isLoggedIn) return

    const handleUserActivity = async () => {
      const isValid = await checkTokenValidity()
      if (!isValid) {
        console.log("[v0] Token validation failed during user activity")
      }
    }

    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"]
    events.forEach((event) => {
      document.addEventListener(event, handleUserActivity, { passive: true })
    })

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleUserActivity)
      })
    }
  }, [isLoggedIn, checkTokenValidity])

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

  const handleEnrollStudents = (courseId: number) => {
    setSelectedCourseId(courseId)
    setShowEnrollStudentsModal(true)
  }

  const handleEditCourse = (courseId: number) => {
    setSelectedCourseId(courseId)
    setShowEditCourseModal(true)
  }

  const handleViewCourse = (courseId: number) => {
    setSelectedCourseId(courseId)
    setShowViewCourseModal(true)
  }

  const handleModalClose = () => {
    setSelectedCourseId(null)
    setShowEnrollStudentsModal(false)
    setShowEditCourseModal(false)
    setShowViewCourseModal(false)
  }

  const handleSuccessfulUpdate = () => {
    if (activeTab === "courses") {
      setActiveTab("home")
      setTimeout(() => setActiveTab("courses"), 100)
    }
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAuthLoading(true)
    setAuthError("")

    try {
      await handleLogin(loginForm.email, loginForm.password)
      setLoginForm({ email: "", password: "" })
      setAuthError("")
    } catch (error) {
      console.error("Login error:", error)
      if (error instanceof Error && !error.message.includes("Session expired")) {
        setAuthError(error.message)
      } else {
        setAuthError("Login failed. Please check your credentials and try again.")
      }
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreatingCourse(true)
    setCourseError("")

    if (!courseForm.title.trim()) {
      setCourseError("Course title is required")
      setIsCreatingCourse(false)
      return
    }

    if (!courseForm.description.trim()) {
      setCourseError("Course description is required")
      setIsCreatingCourse(false)
      return
    }

    if (courseForm.modules.length === 0) {
      setCourseError("At least one module is required")
      setIsCreatingCourse(false)
      return
    }

    for (let i = 0; i < courseForm.modules.length; i++) {
      const module = courseForm.modules[i]
      if (!module.title.trim()) {
        setCourseError(`Module ${i + 1} title is required`)
        setIsCreatingCourse(false)
        return
      }

      if (module.tasks.length === 0) {
        setCourseError(`Module ${i + 1} must have at least one task`)
        setIsCreatingCourse(false)
        return
      }

      for (let j = 0; j < module.tasks.length; j++) {
        const task = module.tasks[j]
        if (!task.title.trim()) {
          setCourseError(`Task ${j + 1} in Module ${i + 1} title is required`)
          setIsCreatingCourse(false)
          return
        }
      }
    }

    try {
      const courseData = {
        title: courseForm.title.trim(),
        description: courseForm.description.trim(),
        version: courseForm.version,
        modules: courseForm.modules.map((module) => ({
          title: module.title.trim(),
          tasks: module.tasks.map((task) => {
            const taskData: any = {
              title: task.title.trim(),
              task_type: task.task_type || "mandatory",
            }

            if (task.reward_points && task.reward_points > 0) {
              taskData.reward_points = task.reward_points
            }
            if (task.bonus_points && task.bonus_points > 0) {
              taskData.bonus_points = task.bonus_points
            }
            if (task.penalty_points && task.penalty_points > 0) {
              taskData.penalty_points = task.penalty_points
            }
            if (task.task_type && task.task_type !== "mandatory") {
              taskData.task_type = task.task_type
            }
            if (task.timetocomplete && task.timetocomplete > 0) {
              taskData.timetocomplete = task.timetocomplete
            }
            if (task.content && task.content.trim()) {
              taskData.content = task.content.trim()
            }
            if (task.video_links && task.video_links.length > 0) {
              taskData.video_links = task.video_links.filter((link) => link.trim())
            }

            return taskData
          }),
        })),
      }

      const response = await makeAuthenticatedRequest(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses`, {
        method: "POST",
        body: JSON.stringify(courseData),
      })

      if (response.status === 401) {
        console.log("[v0] Authentication failed during course creation, user will be redirected")
        return
      }

      let responseData
      try {
        responseData = await response.json()
      } catch (parseError) {
        console.error("Failed to parse response as JSON:", parseError)
        throw new Error(`Server returned invalid JSON. Status: ${response.status}`)
      }

      showToast(`Course "${responseData.title}" created successfully!`)

      setCourseForm({
        title: "",
        description: "",
        version: 1,
        modules: [{ title: "", tasks: [{ title: "", task_type: "mandatory" }] }],
      })
      setShowAddCourseModal(false)

      if (activeTab === "courses") {
        setActiveTab("home")
        setTimeout(() => setActiveTab("courses"), 100)
      }
    } catch (error) {
      console.error("Course creation error:", error)
      if (error instanceof Error && !error.message.includes("Session expired")) {
        const errorMessage = getErrorMessage(error)
        setCourseError(errorMessage)
      }
    } finally {
      setIsCreatingCourse(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold text-white">Loading SuperCoach AI...</h2>
        </motion.div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative overflow-hidden">
        <AnimatePresence>
          {showDemoInfo && (
            <motion.div
              initial={{ opacity: 0, y: -100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -100 }}
              className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-blue-500/90 backdrop-blur-lg text-white px-6 py-3 rounded-xl border border-blue-400/50 shadow-lg"
            >
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">Demo Mode</p>
                  <p className="text-sm">Use: demo@supercoach.ai / demo123</p>
                </div>
                <button onClick={() => setShowDemoInfo(false)} className="ml-4 text-white/80 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-20"
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
                opacity: [0.2, 0.8, 0.2],
              }}
              transition={{
                duration: 3 + i * 0.2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            />
          ))}
        </div>

        <div className="flex min-h-screen">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex flex-col justify-center px-12 relative z-10"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className="flex items-center mb-8">
                <Brain className="w-12 h-12 text-blue-400 mr-4" />
                <h1 className="text-4xl font-bold text-white">SuperCoach AI - Live</h1>
              </div>

              <h2 className="text-5xl font-bold text-white mb-4 leading-tight">
                Your AI-Powered
                <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Learning Companion
                </span>
              </h2>

              <p className="text-xl text-blue-200 mb-12">Transform Your Learning Journey with AI</p>

              <div className="space-y-6">
                {[
                  { icon: Zap, title: "AI-Powered Learning", desc: "Personalized coaching" },
                  { icon: Target, title: "Progress Tracking", desc: "Detailed analytics" },
                  { icon: Sparkles, title: "Interactive Content", desc: "Engaging modules" },
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.2, duration: 0.6 }}
                    whileHover={{ x: 10, scale: 1.02 }}
                    className="flex items-center p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer"
                  >
                    <feature.icon className="w-8 h-8 text-blue-400 mr-4" />
                    <div>
                      <h3 className="text-white font-semibold">{feature.title}</h3>
                      <p className="text-blue-200 text-sm">{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex items-center justify-center px-12"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="w-full max-w-md"
            >
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
                <div className="flex mb-8 bg-white/10 rounded-xl p-1">
                  {["login", "register"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setAuthTab(tab)}
                      className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                        authTab === tab ? "bg-blue-500 text-white shadow-lg" : "text-blue-200 hover:text-white"
                      }`}
                    >
                      {tab === "login" ? "Login" : "Register"}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={authTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {authTab === "login" ? (
                      <form className="space-y-6" onSubmit={handleLoginSubmit}>
                        <div>
                          <input
                            type="email"
                            placeholder="Email Address"
                            value={loginForm.email}
                            onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                            required
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <div>
                          <input
                            type="password"
                            placeholder="Password"
                            value={loginForm.password}
                            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                            required
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => setShowDemoInfo(true)}
                            className="text-blue-300 hover:text-blue-200 text-sm underline transition-colors duration-300"
                          >
                            Need demo credentials?
                          </button>
                        </div>

                        {authError && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center"
                          >
                            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                            {authError}
                          </motion.div>
                        )}

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={isAuthLoading}
                          className="w-full p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isAuthLoading ? (
                            <div className="flex items-center justify-center">
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                              Signing In...
                            </div>
                          ) : (
                            "Sign In"
                          )}
                        </motion.button>
                      </form>
                    ) : (
                      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                        <div>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={registerForm.name}
                            onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <div>
                          <input
                            type="email"
                            placeholder="Email Address"
                            value={registerForm.email}
                            onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <div>
                          <input
                            type="password"
                            placeholder="Password"
                            value={registerForm.password}
                            onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <div>
                          <input
                            type="tel"
                            placeholder="Phone Number"
                            value={registerForm.phone}
                            onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                            className="w-full p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
                          />
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="w-full p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-blue-500/50"
                        >
                          Create Account
                        </motion.button>
                      </form>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-white/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Brain className="w-8 h-8 text-blue-400 mr-3" />
              <h1 className="text-xl font-bold text-white">SuperCoach AI</h1>
            </div>

            <div className="flex space-x-1 bg-white/10 rounded-xl p-1">
              {[
                { id: "home", icon: Home, label: "Home" },
                { id: "courses", icon: BookOpen, label: "Courses" },
                { id: "students", icon: Users, label: "Students" },
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? "bg-blue-500 text-white shadow-lg"
                      : "text-blue-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </motion.button>
              ))}
            </div>

            <div className="flex items-center space-x-4">
              {coachData && (
                <div className="text-right">
                  <div className="text-white font-medium">{coachData.name}</div>
                  <div className="text-blue-200 text-sm">{coachData.email}</div>
                </div>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 hover:text-red-300 transition-all duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "home" && <DashboardHome />}
            {activeTab === "courses" && (
              <CoursesTab
                onAddCourse={() => setShowAddCourseModal(true)}
                onEnrollStudents={handleEnrollStudents}
                onEditCourse={handleEditCourse}
                onViewCourse={handleViewCourse}
              />
            )}
            {activeTab === "students" && <StudentsTabWithStatus />}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        <CreateCourseModal
          key="create-course-modal"
          show={showAddCourseModal}
          onClose={() => setShowAddCourseModal(false)}
          courseForm={courseForm}
          setCourseForm={setCourseForm}
          handleCreateCourse={handleCreateCourse}
          isCreatingCourse={isCreatingCourse}
          courseError={courseError}
          setCourseError={setCourseError}
        />

        <EnrollStudentsModal
          key="enroll-students-modal"
          show={showEnrollStudentsModal}
          onClose={handleModalClose}
          courseId={selectedCourseId}
        />

        <EditCourseModal
          key="edit-course-modal"
          show={showEditCourseModal}
          onClose={handleModalClose}
          courseId={selectedCourseId}
          onSuccessfulUpdate={handleSuccessfulUpdate}
        />

        <ViewCourseModal
          key="view-course-modal"
          show={showViewCourseModal}
          onClose={handleModalClose}
          courseId={selectedCourseId}
        />
      </AnimatePresence>
    </div>
  )
}
