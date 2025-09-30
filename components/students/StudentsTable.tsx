"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Search, Users, AlertCircle } from "lucide-react"
import type { ApiStudent } from "../../types/student"
import { useApi } from "../../hooks/useApi"
import { getStatusColor } from "../../lib/utils"

export function StudentsTable() {
  const [students, setStudents] = useState<ApiStudent[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const { request, loading, error } = useApi()

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const data = await request("/api/students") // this api is used to get the students
      setStudents(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error fetching students:", err)
    }
  }

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.status.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
          <span className="text-white text-lg">Loading students...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-8">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Error Loading Students</h3>
          <p className="text-red-200 mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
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
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 overflow-hidden"
    >
      {/* Search Header */}
      <div className="p-6 border-b border-white/20">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">All Students ({filteredStudents.length})</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-blue-300 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all duration-300 w-64"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredStudents.length === 0 ? (
        <div className="p-12 text-center">
          <Users className="w-16 h-16 text-blue-400 mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold text-white mb-2">
            {searchTerm ? "No students found" : "No students available"}
          </h3>
          <p className="text-blue-200">
            {searchTerm ? "Try adjusting your search terms" : "Students will appear here when available"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="text-left p-4 text-blue-200 font-semibold text-sm uppercase tracking-wider">Name</th>
                <th className="text-left p-4 text-blue-200 font-semibold text-sm uppercase tracking-wider">Email</th>
                <th className="text-left p-4 text-blue-200 font-semibold text-sm uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredStudents.map((student, index) => (
                <motion.tr
                  key={student.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  className="hover:bg-white/5 transition-all duration-300 group"
                >
                  <td className="p-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-white font-medium group-hover:text-blue-200 transition-colors duration-300">
                          {student.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-blue-200 group-hover:text-white transition-colors duration-300">
                      {student.email}
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(student.status)} shadow-lg`}
                    >
                      {student.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  )
}
