"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { BookOpen, Users, Eye, Plus, AlertCircle, Activity, Archive } from "lucide-react"
import type { ApiCourse, CourseVersion } from "../../types/course"
import { useApi } from "../../hooks/useApi"
import { AddRewardModal } from "./AddRewardModal"

interface CoursesTabProps {
  onAddCourse: () => void
  onEnrollStudents: (courseId: number) => void
  onEditCourse: (courseId: number) => void
  onViewCourse: (courseId: number) => void
}

export function CoursesTab({ onAddCourse, onEnrollStudents, onEditCourse, onViewCourse }: CoursesTabProps) {
  const [courses, setCourses] = useState<ApiCourse[]>([])
  const [courseVersions, setCourseVersions] = useState<CourseVersion[]>([])
  const [archivedCourses, setArchivedCourses] = useState<any[]>([])
  const [versionsLoading, setVersionsLoading] = useState(false)
  const [activeSubTab, setActiveSubTab] = useState<"active" | "archived">("active")
  const [showAddRewardModal, setShowAddRewardModal] = useState(false)
  const [selectedCourseIdForReward, setSelectedCourseIdForReward] = useState<number | null>(null)
  const [archivedDataFetched, setArchivedDataFetched] = useState(false)
  const { request, loading, error } = useApi()

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const data = await request("/api/courses")
      setCourses(Array.isArray(data) ? data : [])

      if (Array.isArray(data) && data.length > 0) {
        await fetchAllCourseVersions(data)
      }
    } catch (err) {
      console.error("Error fetching courses:", err)
    }
  }

  const fetchAllCourseVersions = async (coursesList: ApiCourse[]) => {
    try {
      setVersionsLoading(true)
      const allVersions: CourseVersion[] = []

      for (const course of coursesList) {
        try {
          const versionData = await request(`/api/courses/${course.id}/versions`)
          const versionsWithCourseId = versionData.versions.map((v: any) => ({
            ...v,
            course_id: course.id,
          }))
          allVersions.push(...versionsWithCourseId)
        } catch (versionError) {
          console.error(`Error fetching versions for course ${course.id}:`, versionError)
        }
      }

      setCourseVersions(allVersions)
    } catch (err) {
      console.error("Error fetching course versions:", err)
    } finally {
      setVersionsLoading(false)
    }
  }

  const fetchArchivedCourses = async () => {
    if (archivedDataFetched) return

    try {
      setVersionsLoading(true)
      const archivedData = await request("/api/courses/archived")
      setArchivedCourses(Array.isArray(archivedData) ? archivedData : [])
      setArchivedDataFetched(true)
    } catch (err) {
      console.error("Error fetching archived courses:", err)
    } finally {
      setVersionsLoading(false)
    }
  }

  const handleViewCourse = (courseId: number) => {
    onViewCourse(courseId)
  }

  const handleEditCourse = (courseId: number) => {
    onEditCourse(courseId)
  }

  const handleEnrollStudents = (courseId: number) => {
    onEnrollStudents(courseId)
  }

  const handleAddReward = (courseId: number) => {
    setSelectedCourseIdForReward(courseId)
    setShowAddRewardModal(true)
  }

  const handleCloseAddRewardModal = () => {
    setShowAddRewardModal(false)
    setSelectedCourseIdForReward(null)
  }

  const handleTabChange = (tab: "active" | "archived") => {
    setActiveSubTab(tab)
    if (tab === "archived" && !archivedDataFetched) {
      fetchArchivedCourses()
    }
  }

  const activeVersions = courseVersions.filter((version) => version.is_active)

  const renderVersionCard = (version: CourseVersion, index: number) => (
    <motion.div
      key={`${version.id}-${version.version}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <BookOpen className="w-8 h-8 text-blue-400" />
        <div className="flex items-center space-x-2">
          <span className="text-xs text-blue-200 bg-white/10 px-2 py-1 rounded-full">v{version.version}</span>
          <span className={`w-2 h-2 rounded-full ${version.is_active ? "bg-green-500" : "bg-gray-500"}`} />
        </div>
      </div>

      <h3 className="text-xl font-bold text-white mb-2">{version.course_title}</h3>
      <p className="text-blue-200 mb-4">Version {version.version}</p>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Modules</span>
          <span className="text-white font-medium">{version.module_count}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Tasks</span>
          <span className="text-white font-medium">{version.task_count}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Status</span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              version.is_active ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-300"
            }`}
          >
            {version.is_active ? "Active" : "Archived"}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-blue-300">ID: {version.id}</span>
        <div className="flex space-x-2">
          {version.is_active && (
            <>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleAddReward(version.course_id)}
                className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400 hover:bg-yellow-500/30 hover:text-yellow-300 transition-all duration-300"
                title="Add Rewards"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                  />
                </svg>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleEnrollStudents(version.course_id)}
                className="p-2 bg-purple-500/20 rounded-lg text-purple-400 hover:bg-purple-500/30 hover:text-purple-300 transition-all duration-300"
                title="Enroll Students"
              >
                <Users className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleEditCourse(version.course_id)}
                className="p-2 bg-green-500/20 rounded-lg text-green-400 hover:bg-green-500/30 hover:text-green-300 transition-all duration-300"
                title="Edit Course"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </motion.button>
            </>
          )}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleViewCourse(version.course_id)}
            className="p-2 bg-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/30 hover:text-blue-300 transition-all duration-300"
            title="View Course Details"
          >
            <Eye className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )

  const renderArchivedCourseCard = (course: any, index: number) => (
    <motion.div
      key={`archived-${course.id}-${course.version}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <BookOpen className="w-8 h-8 text-blue-400" />
        <div className="flex items-center space-x-2">
          <span className="text-xs text-blue-200 bg-white/10 px-2 py-1 rounded-full">v{course.version}</span>
          <span className="w-2 h-2 rounded-full bg-gray-500" />
        </div>
      </div>

      <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
      <p className="text-blue-200 mb-4">{course.description}</p>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Modules</span>
          <span className="text-white font-medium">{course.module_count || 0}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Version</span>
          <span className="text-white font-medium">{course.version}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Status</span>
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-500/20 text-gray-300">Archived</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-blue-300">ID: {course.version_id}</span>
        <div className="flex space-x-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleViewCourse(course.id)}
            className="p-2 bg-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/30 hover:text-blue-300 transition-all duration-300"
            title="View Course Details"
          >
            <Eye className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
          <span className="text-white text-lg">Loading courses...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Error Loading Courses</h3>
          <p className="text-red-200 mb-4">{error}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchCourses}
            className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300"
          >
            Try Again
          </motion.button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Courses</h1>
        <div className="flex items-center space-x-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchCourses}
            className="flex items-center px-4 py-2 bg-blue-500/20 text-blue-300 rounded-xl hover:bg-blue-500/30 transition-all duration-300"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddCourse}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Course
          </motion.button>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex space-x-1 bg-white/10 rounded-xl p-1 w-fit">
          <motion.button
            onClick={() => handleTabChange("active")}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              activeSubTab === "active"
                ? "bg-blue-500 text-white shadow-lg"
                : "text-blue-200 hover:text-white hover:bg-white/10"
            }`}
          >
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Active Versions</span>
              <span className="bg-white/20 text-xs px-2 py-1 rounded-full">{activeVersions.length}</span>
            </div>
          </motion.button>
          <motion.button
            onClick={() => handleTabChange("archived")}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              activeSubTab === "archived"
                ? "bg-blue-500 text-white shadow-lg"
                : "text-blue-200 hover:text-white hover:bg-white/10"
            }`}
          >
            <div className="flex items-center space-x-2">
              <Archive className="w-4 h-4" />
              <span>Archived Versions</span>
              <span className="bg-white/20 text-xs px-2 py-1 rounded-full">{archivedCourses.length}</span>
            </div>
          </motion.button>
        </div>
      </div>

      {versionsLoading && (
        <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6 mb-6">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
            <span className="text-white">Loading course versions...</span>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeSubTab === "active" ? (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Active Course Versions</h2>
              {activeVersions.length === 0 ? (
                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-12 text-center">
                  <Activity className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-white mb-2">No active course versions</h3>
                  <p className="text-blue-200 mb-4">Create your first course to get started</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onAddCourse}
                    className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg mx-auto"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Course
                  </motion.button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeVersions.map((version, index) => renderVersionCard(version, index))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Archived Course Versions</h2>
              {archivedCourses.length === 0 ? (
                <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-12 text-center">
                  <Archive className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-white mb-2">No archived course versions</h3>
                  <p className="text-blue-200">Archived course versions will appear here when available</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {archivedCourses.map((course, index) => renderArchivedCourseCard(course, index))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AddRewardModal
        show={showAddRewardModal}
        onClose={handleCloseAddRewardModal}
        courseId={selectedCourseIdForReward || 0}
      />
    </div>
  )
}
