"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Gift, AlertCircle, Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Button } from "../ui/button"

interface ExistingReward {
  id: number
  title: string
  description: string
  value: number
  reward_type: string
  created_at: string
  is_active?: boolean
  trigger_condition?: {
    task_id?: number
    task_title?: string
    points_threshold?: number
    consecutive_tasks?: number
  }
}

interface Task {
  id: number
  title: string
}

interface AddRewardModalProps {
  show: boolean
  onClose: () => void
  courseId: number
}

export function AddRewardModal({ show, onClose, courseId }: AddRewardModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [courseTasks, setCourseTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(false)
  const [existingRewards, setExistingRewards] = useState<ExistingReward[]>([])
  const [loadingRewards, setLoadingRewards] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [tasksError, setTasksError] = useState<string | null>(null)

  const form = useForm<RewardFormData>({
    resolver: zodResolver(rewardFormSchema),
    defaultValues: {
      title: "",
      description: "",
      value: 0,
      reward_type: "task_completion",
      selected_task: "",
      points_threshold: undefined,
      consecutive_tasks_count: undefined,
      reward_content: "video",
      url: "",
      content_title: "",
      video_title: "",
    },
  })

  const watchRewardType = form.watch("reward_type")
  const watchRewardContent = form.watch("reward_content")

  // Fetch course tasks when modal opens
  useEffect(() => {
    if (show && courseId) {
      setShowForm(false) // Reset to rewards list view
      fetchExistingRewards()
    }
  }, [show, courseId])

  const fetchCourseTasks = async () => {
    setLoadingTasks(true)
    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/courses/${courseId}/details`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Extract all task names from modules
      const tasks: Task[] = []
      if (data.modules && Array.isArray(data.modules)) {
        data.modules.forEach((module: any) => {
          if (module.tasks && Array.isArray(module.tasks)) {
            module.tasks.forEach((task: any) => {
              tasks.push({
                id: task.id,
                title: task.title,
              })
            })
          }
        })
      }

      setCourseTasks(tasks)
      setTasksError(null)
    } catch (err) {
      console.error("Error fetching course tasks:", err)
      setTasksError("Failed to load course tasks")
    } finally {
      setLoadingTasks(false)
    }
  }

  const fetchExistingRewards = async () => {
    setLoadingRewards(true)
    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/rewards?course_id=${courseId}`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      const rewards = Array.isArray(data) ? data : Array.isArray(data?.rewards) ? data.rewards : []
      setExistingRewards(rewards)
    } catch (err) {
      console.error("Error fetching existing rewards:", err)
      setError("Failed to load existing rewards")
    } finally {
      setLoadingRewards(false)
    }
  }

  const handleManualSubmit = async () => {
    console.log("Manual submit triggered")
    const isValid = await form.trigger()
    console.log("Form validation result:", isValid)

    if (isValid) {
      const formData = form.getValues()
      console.log("Form data for manual submit:", formData)
      await onSubmit(formData)
    } else {
      console.log("Form validation failed:", form.formState.errors)
    }
  }

  const onSubmit = async (data: RewardFormData) => {
    console.log("Form submitted with data:", data)
    setIsSubmitting(true)
    setError(null)

    try {
      const accessToken = localStorage.getItem("access_token")
      if (!accessToken) {
        throw new Error("Authentication token not found. Please log in.")
      }

      const rewardData: any = {
        title: data.title,
        description: data.description,
        reward_type: data.reward_type,
        value: data.value,
        course_id: courseId,
      }

      // Build trigger_condition with only populated fields
      const triggerCondition: any = {}

      if (data.reward_type === "task_completion" && data.selected_task) {
        // Find the task ID for the selected task title
        const selectedTask = courseTasks.find((task) => task.title === data.selected_task)
        if (selectedTask) {
          triggerCondition.task_id = selectedTask.id
          triggerCondition.task_title = data.selected_task
        }
      } else if (data.reward_type === "points_milestone" && data.points_threshold) {
        triggerCondition.points_threshold = data.points_threshold
      } else if (data.reward_type === "consecutive_task_completion" && data.consecutive_tasks_count) {
        triggerCondition.consecutive_tasks = data.consecutive_tasks_count
      }

      // Only add trigger_condition if it has properties
      if (Object.keys(triggerCondition).length > 0) {
        rewardData.trigger_condition = triggerCondition
      }

      // Build reward_content with only populated fields
      const rewardContent: any = {}

      if (data.reward_content) {
        rewardContent.type = data.reward_content

        if (data.url && data.url.trim()) {
          rewardContent.url = data.url.trim()
        }

        if (data.reward_content === "document" && data.content_title && data.content_title.trim()) {
          rewardContent.title = data.content_title.trim()
        } else if (data.reward_content === "video" && data.video_title && data.video_title.trim()) {
          rewardContent.title = data.video_title.trim()
        }
      }

      // Only add reward_content if it has properties beyond just type
      if (Object.keys(rewardContent).length > 1) {
        rewardData.reward_content = rewardContent
      } else if (rewardContent.type) {
        rewardData.reward_content = { type: rewardContent.type }
      }

      console.log("Sending reward data to API:", rewardData)
      console.log("API URL:", `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/rewards`)

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/rewards`, {
        method: "POST",
        headers: {
          "ngrok-skip-browser-warning": "true",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(rewardData),
      })

      console.log("API Response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      const responseData = await response.json()
      console.log("API Response data:", responseData)

      showToast(`Reward "${data.title}" created successfully!`)
      form.reset()
      setShowForm(false) // Go back to rewards list after creation
      fetchExistingRewards() // Refresh rewards list
    } catch (err) {
      console.error("Error creating reward:", err)
      setError(err instanceof Error ? err.message : "Failed to create reward")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleShowForm = async () => {
    setError(null)
    await fetchCourseTasks()
    setShowForm(true)
  }

  const handleBackToList = () => {
    setShowForm(false)
    form.reset()
    setError(null)
  }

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

  return (
    <Dialog open={show} onOpenChange={onClose}>
      <DialogContent className="bg-white/10 backdrop-blur-lg border border-white/20 max-w-2xl max-h-[90vh] flex flex-col">
        {/* Custom Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-300 text-white hover:text-red-300"
        >
          <X className="w-5 h-5" />
        </button>

        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-white flex items-center">
            <Gift className="w-6 h-6 mr-2 text-yellow-400" />
            {showForm ? "Add New Reward" : "Course Rewards"}
          </DialogTitle>
        </DialogHeader>

        {!showForm ? (
          // Existing Rewards List View
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {loadingRewards ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mr-3" />
                <span className="text-white">Loading existing rewards...</span>
              </div>
            ) : (
              <>
                <div className="flex justify-center pt-2">
                  <Button
                    onClick={handleShowForm}
                    className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-all duration-300"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Reward
                  </Button>
                </div>

                {existingRewards.length > 0 && (
                  <div className="space-y-3 mt-4 mb-6">
                    <h3 className="text-lg font-semibold text-white mb-3">Existing Rewards</h3>
                    {existingRewards.map((reward) => (
                      <motion.div
                        key={reward.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 border border-white/10 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-white mb-1">{reward.title}</h4>
                            <p className="text-sm text-blue-200 mb-2">{reward.description}</p>
                            <div className="flex items-center flex-wrap gap-4 text-xs text-blue-300">
                              <span>
                                <span className="text-blue-200">Value:</span> {reward.value}
                              </span>
                              <span>
                                <span className="text-blue-200">Trigger:</span> {
                                  reward.trigger_condition?.task_title
                                    ? reward.trigger_condition.task_title
                                    : reward.trigger_condition?.points_threshold
                                      ? `Points ≥ ${reward.trigger_condition.points_threshold}`
                                      : reward.trigger_condition?.consecutive_tasks
                                        ? `Consecutive Tasks: ${reward.trigger_condition.consecutive_tasks}`
                                        : "—"
                                }
                              </span>
                              <span>
                                <span className="text-blue-200">Active:</span> {reward.is_active ? "Yes" : "No"}
                              </span>
                            </div>
                          </div>
                          <Gift className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {existingRewards.length === 0 && !loadingRewards && (
                  <div className="text-center py-8">
                    <Gift className="w-12 h-12 text-blue-400 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold text-white mb-2">No rewards yet</h3>
                    <p className="text-blue-200 mb-4">Create your first reward for this course</p>
                  </div>
                )}
              </>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center"
              >
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </div>
        ) : (
          // Add New Reward Form View
          <>
            <div className="flex-shrink-0 mb-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBackToList}
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
              >
                ← Back to Rewards
              </Button>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 overflow-y-auto space-y-4 pr-2">
                {/* ... existing form fields ... */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-blue-200">Title *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter reward title"
                            className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-blue-200">Value *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            placeholder="Enter value"
                            onChange={(e) => field.onChange(Number.parseInt(e.target.value) || 0)}
                            className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-200">Description *</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Enter reward description"
                          rows={2}
                          className="bg-white/10 border-white/30 text-white placeholder-blue-200 resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reward_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-200">Reward Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/10 border-white/30 text-white">
                            <SelectValue placeholder="Select reward type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-slate-800 border-white/30">
                          <SelectItem
                            value="task_completion"
                            className="text-white hover:bg-white/10 focus:bg-white/10"
                          >
                            Task Completion
                          </SelectItem>
                          <SelectItem
                            value="points_milestone"
                            className="text-white hover:bg-white/10 focus:bg-white/10"
                          >
                            Points Milestone
                          </SelectItem>
                          <SelectItem
                            value="consecutive_task_completion"
                            className="text-white hover:bg-white/10 focus:bg-white/10"
                          >
                            Consecutive Task Completion
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Dynamic fields based on reward type */}
                <AnimatePresence mode="wait">
                  {watchRewardType === "task_completion" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FormField
                        control={form.control}
                        name="selected_task"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200">Select Task *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/10 border-white/30 text-white">
                                  <SelectValue placeholder={loadingTasks ? "Loading tasks..." : "Select a task"} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-800 border-white/30 max-h-60">
                                {courseTasks.map((task) => (
                                  <SelectItem
                                    key={task.id}
                                    value={task.title}
                                    className="text-white hover:bg-white/10 focus:bg-white/10"
                                  >
                                    {task.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}

                  {watchRewardType === "points_milestone" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FormField
                        control={form.control}
                        name="points_threshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200">Points Threshold *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                placeholder="Enter points threshold"
                                value={field.value || ""}
                                onChange={(e) =>
                                  field.onChange(e.target.value ? Number.parseInt(e.target.value) : undefined)
                                }
                                className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}

                  {watchRewardType === "consecutive_task_completion" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FormField
                        control={form.control}
                        name="consecutive_tasks_count"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200">Consecutive Tasks Count *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                placeholder="Enter consecutive tasks count"
                                value={field.value || ""}
                                onChange={(e) =>
                                  field.onChange(e.target.value ? Number.parseInt(e.target.value) : undefined)
                                }
                                className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <FormField
                  control={form.control}
                  name="reward_content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-200">Reward Content *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/10 border-white/30 text-white">
                            <SelectValue placeholder="Select reward content type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-slate-800 border-white/30">
                          <SelectItem value="video" className="text-white hover:bg-white/10 focus:bg-white/10">
                            Video
                          </SelectItem>
                          <SelectItem value="document" className="text-white hover:bg-white/10 focus:bg-white/10">
                            Document
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-200">URL *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter URL"
                          className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <AnimatePresence mode="wait">
                  {watchRewardContent === "document" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FormField
                        control={form.control}
                        name="content_title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200">Document Title *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter document title"
                                className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}

                  {watchRewardContent === "video" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FormField
                        control={form.control}
                        name="video_title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200">Video Title *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter video title"
                                className="bg-white/10 border-white/30 text-white placeholder-blue-200"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBackToList}
                    className="flex-1 bg-white/10 text-white border-white/30 hover:bg-white/20"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    onClick={handleManualSubmit}
                    className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Creating...
                      </div>
                    ) : (
                      "Create Reward"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

const rewardFormSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    value: z.number().int().positive("Value must be a positive integer"),
    reward_type: z.enum(["task_completion", "points_milestone", "consecutive_task_completion"]),
    selected_task: z.string().optional(),
    points_threshold: z.number().optional(),
    consecutive_tasks_count: z.number().optional(),
    reward_content: z.enum(["video", "document"]),
    url: z.string().optional(),
    content_title: z.string().optional(),
    video_title: z.string().optional(),
  })
  .refine(
    (data) => {
      // Validate reward content requirements
      if (data.reward_content === "document") {
        if (!data.url || data.url.trim() === "") {
          return false
        }
        if (!data.content_title || data.content_title.trim() === "") {
          return false
        }
      }
      if (data.reward_content === "video") {
        if (!data.url || data.url.trim() === "") {
          return false
        }
        if (!data.video_title || data.video_title.trim() === "") {
          return false
        }
      }

      // Validate reward type requirements - only check relevant fields
      if (data.reward_type === "task_completion") {
        if (!data.selected_task || data.selected_task.trim() === "") {
          return false
        }
      }
      if (data.reward_type === "points_milestone") {
        if (!data.points_threshold || data.points_threshold <= 0) {
          return false
        }
      }
      if (data.reward_type === "consecutive_task_completion") {
        if (!data.consecutive_tasks_count || data.consecutive_tasks_count <= 0) {
          return false
        }
      }

      return true
    },
    {
      message: "Please fill all required fields based on your selections",
      path: ["url"],
    },
  )

type RewardFormData = z.infer<typeof rewardFormSchema>
