"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Activity } from "lucide-react"
import { DashboardMetrics } from "./DashboardMetrics"
import { StudentsTable } from "../students/StudentsTable"

export function DashboardHome() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-blue-200 mt-1">Welcome back! Here's what's happening with your students.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          className="flex items-center px-4 py-2 bg-blue-500/20 text-blue-300 rounded-xl hover:bg-blue-500/30 transition-all duration-300"
        >
          <Activity className="w-4 h-4 mr-2" />
          Refresh Data
        </motion.button>
      </div>

      <DashboardMetrics key={`metrics-${refreshKey}`} />

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white">Recent Students</h2>
        <StudentsTable key={`students-${refreshKey}`} />
      </div>
    </div>
  )
}
