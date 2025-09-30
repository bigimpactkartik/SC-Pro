"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { BookOpen, Users, TrendingUp, AlertCircle } from "lucide-react"
import type { DashboardMetrics as DashboardMetricsType } from "../../types/api"
import { useApi } from "../../hooks/useApi"

export function DashboardMetrics() {
  const [metrics, setMetrics] = useState<DashboardMetricsType | null>(null)
  const { request, loading, error } = useApi()

  useEffect(() => {
    fetchDashboardMetrics()
  }, [])

  const fetchDashboardMetrics = async () => {
    try {
      const data = await request("/api/dashboard/metrics") // this api is used to get the metrics of the dashboard
      setMetrics(data)
    } catch (err) {
      console.error("Error fetching dashboard metrics:", err)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6">
            <div className="animate-pulse">
              <div className="w-8 h-8 bg-white/20 rounded-lg mb-4"></div>
              <div className="h-8 bg-white/20 rounded mb-2"></div>
              <div className="h-4 bg-white/20 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6 mb-8">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Error Loading Metrics</h3>
          <p className="text-red-200 mb-4">{error}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchDashboardMetrics}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300"
          >
            Try Again
          </motion.button>
        </div>
      </div>
    )
  }

  if (!metrics) return null

  const metricCards = [
    {
      title: "Live Courses",
      value: metrics.live_courses,
      icon: BookOpen,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-500/20",
      iconColor: "text-blue-400",
    },
    {
      title: "Total Students",
      value: metrics.total_students,
      icon: Users,
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-500/20",
      iconColor: "text-green-400",
    },
    {
      title: "Average Progress",
      value: `${metrics.avg_progress}%`,
      icon: TrendingUp,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-500/20",
      iconColor: "text-purple-400",
    },
    {
      title: "Need Help",
      value: metrics.need_help,
      icon: AlertCircle,
      color: "from-orange-500 to-red-500",
      bgColor: "bg-orange-500/20",
      iconColor: "text-orange-400",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {metricCards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.5 }}
          whileHover={{ scale: 1.02, y: -5 }}
          className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 p-6 hover:border-white/40 transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${card.bgColor}`}>
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
            <div className="text-right">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                className="text-3xl font-bold text-white"
              >
                {card.value}
              </motion.div>
            </div>
          </div>
          <h3 className="text-blue-200 font-medium">{card.title}</h3>
          <div className="mt-2">
            <div className={`h-1 bg-gradient-to-r ${card.color} rounded-full`}></div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
