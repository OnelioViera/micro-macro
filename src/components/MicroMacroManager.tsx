"use client";

import React, { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Edit3,
  BarChart3,
  Users,
  Calendar,
  Target,
  Save,
  X,
  Check,
  Briefcase,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Task {
  id: number;
  employee: string;
  task: string;
  department: string;
  priority: "High" | "Medium" | "Low";
  status: "Not Started" | "In Progress" | "Completed";
  deadline: string;
  hoursEstimated: number;
  hoursActual: number;
  notes: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  tasks: Task[];
}

const MicroMacroManager = () => {
  const [activeTab, setActiveTab] = useState("micro");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [showJobForm, setShowJobForm] = useState(false);
  const [showJobSelector, setShowJobSelector] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobDescription, setNewJobDescription] = useState("");
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editingJobTitle, setEditingJobTitle] = useState("");
  const [editingJobDescription, setEditingJobDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const isInitialized = useRef(false);
  const isUpdatingInternally = useRef(false);

  // Get current job and its tasks
  const currentJob = jobs.find((job) => job.id === currentJobId);
  const tasks = currentJob?.tasks || [];

  // Initialize jobs from localStorage on component mount
  useEffect(() => {
    let isInitialLoad = true;

    const loadJobs = () => {
      const savedJobs = localStorage.getItem("micro-macro-jobs");
      const savedCurrentJobId = localStorage.getItem("micro-macro-current-job");

      if (savedJobs) {
        const parsedJobs = JSON.parse(savedJobs);
        setJobs(parsedJobs);

        if (
          savedCurrentJobId &&
          parsedJobs.find((job: Job) => job.id === savedCurrentJobId)
        ) {
          setCurrentJobId(savedCurrentJobId);
        } else if (parsedJobs.length > 0) {
          setCurrentJobId(parsedJobs[0].id);
        } else {
          setCurrentJobId(null);
        }
      } else if (isInitialLoad) {
        // Only create default job on initial load
        const defaultJob: Job = {
          id: "default-job-1",
          title: "Sample Project",
          description: "A sample project to get you started",
          createdAt: new Date().toISOString(),
          tasks: [
            {
              id: 1,
              employee: "John Doe",
              task: "Complete Q4 report",
              department: "Finance",
              priority: "High",
              status: "In Progress",
              deadline: "2025-09-20",
              hoursEstimated: 8,
              hoursActual: 6,
              notes: "Making good progress",
            },
            {
              id: 2,
              employee: "Jane Smith",
              task: "Review marketing campaign",
              department: "Marketing",
              priority: "Medium",
              status: "Completed",
              deadline: "2025-09-15",
              hoursEstimated: 4,
              hoursActual: 5,
              notes: "Delivered ahead of schedule",
            },
          ],
        };
        setJobs([defaultJob]);
        setCurrentJobId(defaultJob.id);
      } else {
        // External update resulted in no jobs
        setJobs([]);
        setCurrentJobId(null);
      }
    };

    // Load jobs initially
    loadJobs();
    isInitialLoad = false;
    setIsLoading(false);

    // Listen for storage changes (when other components update localStorage)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "micro-macro-jobs") {
        loadJobs();
      }
    };

    // Listen for custom events (for same-tab updates)
    const handleJobsUpdate = () => {
      if (isInitialized.current && !isUpdatingInternally.current) {
        loadJobs();
      }
    };

    // Set up event listeners after a small delay to avoid initial load conflicts
    setTimeout(() => {
      isInitialized.current = true;
      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("jobsUpdated", handleJobsUpdate);
    }, 100);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("jobsUpdated", handleJobsUpdate);
    };
  }, []);

  // Save jobs to localStorage whenever jobs change
  useEffect(() => {
    // Don't save or dispatch events during initial load
    if (isLoading) return;

    // Set flag to prevent our own event listener from responding
    isUpdatingInternally.current = true;

    if (jobs.length > 0) {
      localStorage.setItem("micro-macro-jobs", JSON.stringify(jobs));
    } else {
      localStorage.removeItem("micro-macro-jobs");
    }

    // Dispatch custom event to notify other components of changes
    window.dispatchEvent(new CustomEvent("jobsUpdated"));

    // Reset flag after a small delay
    setTimeout(() => {
      isUpdatingInternally.current = false;
    }, 50);
  }, [jobs, isLoading]);

  // Save current job ID to localStorage
  useEffect(() => {
    if (currentJobId) {
      localStorage.setItem("micro-macro-current-job", currentJobId);
    }
  }, [currentJobId]);

  const [newTask, setNewTask] = useState<Omit<Task, "id">>({
    employee: "",
    task: "",
    department: "",
    priority: "Medium",
    status: "Not Started",
    deadline: "",
    hoursEstimated: 0,
    hoursActual: 0,
    notes: "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<Task>({} as Task);

  // Job management functions
  const createJob = () => {
    if (newJobTitle.trim()) {
      const newJob: Job = {
        id: `job-${Date.now()}`,
        title: newJobTitle.trim(),
        description: newJobDescription.trim(),
        createdAt: new Date().toISOString(),
        tasks: [],
      };

      setJobs((prev) => [...prev, newJob]);
      setCurrentJobId(newJob.id);
      setNewJobTitle("");
      setNewJobDescription("");
      setShowJobForm(false);

      // Show success toast
      toast.success("Project created", {
        description: `"${newJob.title}" has been created successfully.`,
      });
    }
  };

  const switchJob = (jobId: string) => {
    setCurrentJobId(jobId);
    setShowJobSelector(false);
  };

  const updateJobTasks = (updatedTasks: Task[]) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === currentJobId ? { ...job, tasks: updatedTasks } : job
      )
    );
  };

  // Edit and delete job functions
  const startEditingJob = (job: Job) => {
    setEditingJobId(job.id);
    setEditingJobTitle(job.title);
    setEditingJobDescription(job.description);
  };

  const saveJobEdit = () => {
    if (editingJobTitle.trim() && editingJobId) {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === editingJobId
            ? {
                ...job,
                title: editingJobTitle.trim(),
                description: editingJobDescription.trim(),
              }
            : job
        )
      );
      setEditingJobId(null);
      setEditingJobTitle("");
      setEditingJobDescription("");

      // Show success toast
      toast.success("Project updated", {
        description: "Project details have been saved successfully.",
      });
    }
  };

  const cancelJobEdit = () => {
    setEditingJobId(null);
    setEditingJobTitle("");
    setEditingJobDescription("");
  };

  const deleteJob = (jobId: string) => {
    const jobToDelete = jobs.find((job) => job.id === jobId);
    setJobs((prev) => prev.filter((job) => job.id !== jobId));

    // If we're deleting the current job, switch to another job or clear selection
    if (jobId === currentJobId) {
      const remainingJobs = jobs.filter((job) => job.id !== jobId);
      if (remainingJobs.length > 0) {
        setCurrentJobId(remainingJobs[0].id);
      } else {
        setCurrentJobId(null);
      }
    }

    // Show success toast
    toast.success("Project deleted", {
      description: `"${jobToDelete?.title}" has been permanently deleted.`,
      action: {
        label: "Undo",
        onClick: () => {
          // Restore the deleted job
          if (jobToDelete) {
            setJobs((prev) => [...prev, jobToDelete]);
            setCurrentJobId(jobToDelete.id);
            toast.success("Project restored");
          }
        },
      },
    });
  };

  // Macro calculations
  const macroMetrics = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.status === "Completed").length,
    inProgressTasks: tasks.filter((t) => t.status === "In Progress").length,
    highPriorityTasks: tasks.filter((t) => t.priority === "High").length,
    totalEstimatedHours: tasks.reduce(
      (sum, t) => sum + Number(t.hoursEstimated),
      0
    ),
    totalActualHours: tasks.reduce((sum, t) => sum + Number(t.hoursActual), 0),
    departmentBreakdown: tasks.reduce(
      (acc, task) => {
        acc[task.department] = (acc[task.department] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    ),
    completionRate:
      tasks.length > 0
        ? Math.round(
            (tasks.filter((t) => t.status === "Completed").length /
              tasks.length) *
              100
          )
        : 0,
  };

  const addTask = () => {
    if (newTask.employee && newTask.task && currentJobId) {
      const taskToAdd = { ...newTask, id: Date.now() };
      const updatedTasks = [...tasks, taskToAdd];
      updateJobTasks(updatedTasks);
      setNewTask({
        employee: "",
        task: "",
        department: "",
        priority: "Medium",
        status: "Not Started",
        deadline: "",
        hoursEstimated: 0,
        hoursActual: 0,
        notes: "",
      });

      // Show success toast
      toast.success("Task added", {
        description: `"${taskToAdd.task}" has been added to the project.`,
      });
    }
  };

  const deleteTask = (id: number) => {
    const taskToDelete = tasks.find((task) => task.id === id);
    const updatedTasks = tasks.filter((task) => task.id !== id);
    updateJobTasks(updatedTasks);

    // Show success toast
    toast.success("Task deleted", {
      description: `"${taskToDelete?.task}" has been removed from the project.`,
      action: {
        label: "Undo",
        onClick: () => {
          // Restore the deleted task
          if (taskToDelete) {
            const restoredTasks = [...updatedTasks, taskToDelete].sort(
              (a, b) => a.id - b.id
            );
            updateJobTasks(restoredTasks);
            toast.success("Task restored");
          }
        },
      },
    });
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditingTask({ ...task });
  };

  const saveEdit = () => {
    const updatedTasks = tasks.map((task) =>
      task.id === editingId ? editingTask : task
    );
    updateJobTasks(updatedTasks);
    setEditingId(null);
    setEditingTask({} as Task);

    // Show success toast
    toast.success("Task updated", {
      description: "Task details have been saved successfully.",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTask({} as Task);
  };

  const updateTask = (
    id: number,
    field: keyof Task,
    value: string | number
  ) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, [field]: value } : task
    );
    updateJobTasks(updatedTasks);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "destructive";
      case "Medium":
        return "secondary";
      case "Low":
        return "default";
      default:
        return "default";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Management Dashboard
        </h1>

        {/* Job Selection/Creation Area */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4 flex-1">
                <Briefcase className="w-6 h-6 text-blue-600" />
                <div className="flex-1">
                  {editingJobId === currentJobId ? (
                    <div className="space-y-2">
                      <Input
                        value={editingJobTitle}
                        onChange={(e) => setEditingJobTitle(e.target.value)}
                        className="text-xl font-semibold"
                        placeholder="Project title"
                      />
                      <Input
                        value={editingJobDescription}
                        onChange={(e) =>
                          setEditingJobDescription(e.target.value)
                        }
                        className="text-sm"
                        placeholder="Project description"
                      />
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={saveJobEdit}
                          size="sm"
                          className="bg-green-600 hover:bg-green-800 text-white"
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button
                          onClick={cancelJobEdit}
                          size="sm"
                          variant="outline"
                          className="text-gray-600 hover:text-gray-800"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h2 className="text-xl font-semibold text-gray-800">
                        {currentJob ? currentJob.title : "No Job Selected"}
                      </h2>
                      {currentJob && (
                        <p className="text-sm text-gray-600">
                          {currentJob.description}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {currentJob && editingJobId !== currentJobId && (
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => startEditingJob(currentJob)}
                      size="sm"
                      variant="ghost"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Project</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete &ldquo;
                            {currentJob.title}&rdquo;? This will also delete all
                            associated tasks. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteJob(currentJob.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete Project
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                {jobs.length > 1 && (
                  <div className="relative">
                    <Button
                      variant="outline"
                      onClick={() => setShowJobSelector(!showJobSelector)}
                      className="flex items-center space-x-2"
                    >
                      <span>Switch Job</span>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                    {showJobSelector && (
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                        <div className="py-1">
                          {jobs.map((job) => (
                            <div
                              key={job.id}
                              className={`flex items-center justify-between px-4 py-2 text-sm hover:bg-gray-100 ${
                                job.id === currentJobId
                                  ? "bg-blue-50 text-blue-600"
                                  : "text-gray-700"
                              }`}
                            >
                              <button
                                onClick={() => switchJob(job.id)}
                                className="flex-1 text-left"
                              >
                                <div className="font-medium">{job.title}</div>
                                <div className="text-xs text-gray-500 truncate">
                                  {job.description}
                                </div>
                              </button>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    startEditingJob(job);
                                    setShowJobSelector(false);
                                  }}
                                  size="sm"
                                  variant="ghost"
                                  className="text-blue-600 hover:text-blue-800 p-1 h-6 w-6"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      onClick={(e) => e.stopPropagation()}
                                      size="sm"
                                      variant="ghost"
                                      className="text-red-600 hover:text-red-800 p-1 h-6 w-6"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Delete Project
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete &ldquo;
                                        {job.title}&rdquo;? This will also
                                        delete all associated tasks. This action
                                        cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        Cancel
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => {
                                          deleteJob(job.id);
                                          setShowJobSelector(false);
                                        }}
                                        className="bg-red-600 hover:bg-red-700"
                                      >
                                        Delete Project
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <Button
                  onClick={() => setShowJobForm(!showJobForm)}
                  className="flex items-center space-x-2 hover:bg-gray-300 hover:text-gray-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Job</span>
                </Button>
              </div>
            </div>

            {/* New Job Form */}
            {showJobForm && (
              <div className="border-t pt-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Title *
                    </label>
                    <Input
                      placeholder="Enter job title"
                      value={newJobTitle}
                      onChange={(e) => setNewJobTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <Input
                      placeholder="Brief description of the job"
                      value={newJobDescription}
                      onChange={(e) => setNewJobDescription(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button onClick={createJob} disabled={!newJobTitle.trim()}>
                    <Save className="w-4 h-4 mr-2" />
                    Create Job
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowJobForm(false);
                      setNewJobTitle("");
                      setNewJobDescription("");
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Job Stats */}
            {currentJob && (
              <div className="border-t pt-4 mt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {tasks.length}
                    </div>
                    <div className="text-xs text-gray-600">Total Tasks</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {tasks.filter((t) => t.status === "Completed").length}
                    </div>
                    <div className="text-xs text-gray-600">Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {tasks.filter((t) => t.status === "In Progress").length}
                    </div>
                    <div className="text-xs text-gray-600">In Progress</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {tasks.filter((t) => t.priority === "High").length}
                    </div>
                    <div className="text-xs text-gray-600">High Priority</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-200 rounded-lg p-1 mb-8 w-fit">
          <Button
            onClick={() => setActiveTab("micro")}
            variant={activeTab === "micro" ? "default" : "ghost"}
            className={
              activeTab === "micro"
                ? "bg-white text-blue-600 shadow-sm hover:bg-gray-50"
                : "hover:bg-gray-300 hover:text-gray-700"
            }
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Micro Management
          </Button>
          <Button
            onClick={() => setActiveTab("macro")}
            variant={activeTab === "macro" ? "default" : "ghost"}
            className={
              activeTab === "macro"
                ? "bg-white text-blue-600 shadow-sm hover:bg-gray-50"
                : "hover:bg-gray-300 hover:text-gray-700"
            }
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Macro Overview
          </Button>
        </div>

        {activeTab === "micro" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              Detailed Task Management
            </h2>

            {/* Add New Task Form */}
            <Card>
              <CardHeader>
                <CardTitle>Add New Task</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Employee Name"
                    value={newTask.employee}
                    onChange={(e) =>
                      setNewTask({ ...newTask, employee: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Task Description"
                    value={newTask.task}
                    onChange={(e) =>
                      setNewTask({ ...newTask, task: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Department"
                    value={newTask.department}
                    onChange={(e) =>
                      setNewTask({ ...newTask, department: e.target.value })
                    }
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        priority: e.target.value as Task["priority"],
                      })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                  <select
                    value={newTask.status}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        status: e.target.value as Task["status"],
                      })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <Input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) =>
                      setNewTask({ ...newTask, deadline: e.target.value })
                    }
                  />
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Estimated Hours
                    </label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={newTask.hoursEstimated}
                      onChange={(e) =>
                        setNewTask({
                          ...newTask,
                          hoursEstimated: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Actual Hours
                    </label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={newTask.hoursActual}
                      onChange={(e) =>
                        setNewTask({
                          ...newTask,
                          hoursActual: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <Input
                    placeholder="Notes"
                    value={newTask.notes}
                    onChange={(e) =>
                      setNewTask({ ...newTask, notes: e.target.value })
                    }
                  />
                </div>
                <Button
                  onClick={addTask}
                  className="mt-4 hover:bg-gray-300 hover:text-gray-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </CardContent>
            </Card>

            {/* Tasks Table */}
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Task</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Hours (Actual/Est)</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.map((task) => (
                        <TableRow key={task.id}>
                          {editingId === task.id ? (
                            // Editing row
                            <>
                              <TableCell>
                                <Input
                                  value={editingTask.employee}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      employee: e.target.value,
                                    })
                                  }
                                  className="text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  value={editingTask.task}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      task: e.target.value,
                                    })
                                  }
                                  className="text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  value={editingTask.department}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      department: e.target.value,
                                    })
                                  }
                                  className="text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <select
                                  value={editingTask.priority}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      priority: e.target
                                        .value as Task["priority"],
                                    })
                                  }
                                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs ring-offset-background file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <option value="Low">Low</option>
                                  <option value="Medium">Medium</option>
                                  <option value="High">High</option>
                                </select>
                              </TableCell>
                              <TableCell>
                                <select
                                  value={editingTask.status}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      status: e.target.value as Task["status"],
                                    })
                                  }
                                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs ring-offset-background file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <option value="Not Started">
                                    Not Started
                                  </option>
                                  <option value="In Progress">
                                    In Progress
                                  </option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="date"
                                  value={editingTask.deadline}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      deadline: e.target.value,
                                    })
                                  }
                                  className="text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <div className="flex items-center space-x-1">
                                    <span className="text-xs text-gray-500 w-8">
                                      Act:
                                    </span>
                                    <Input
                                      type="number"
                                      value={editingTask.hoursActual}
                                      onChange={(e) =>
                                        setEditingTask({
                                          ...editingTask,
                                          hoursActual: Number(e.target.value),
                                        })
                                      }
                                      className="w-16 text-xs"
                                    />
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-xs text-gray-500 w-8">
                                      Est:
                                    </span>
                                    <Input
                                      type="number"
                                      value={editingTask.hoursEstimated}
                                      onChange={(e) =>
                                        setEditingTask({
                                          ...editingTask,
                                          hoursEstimated: Number(
                                            e.target.value
                                          ),
                                        })
                                      }
                                      className="w-16 text-xs"
                                    />
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Input
                                  value={editingTask.notes}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      notes: e.target.value,
                                    })
                                  }
                                  className="text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-1">
                                  <Button
                                    onClick={saveEdit}
                                    size="sm"
                                    variant="ghost"
                                    className="text-green-600 hover:text-green-800 p-1"
                                  >
                                    <Check className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    onClick={cancelEdit}
                                    size="sm"
                                    variant="ghost"
                                    className="text-gray-600 hover:text-gray-800 p-1"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </>
                          ) : (
                            // Display row
                            <>
                              <TableCell className="text-sm">
                                {task.employee}
                              </TableCell>
                              <TableCell className="text-sm">
                                {task.task}
                              </TableCell>
                              <TableCell className="text-sm">
                                {task.department}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={getPriorityColor(task.priority)}
                                >
                                  {task.priority}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <select
                                  value={task.status}
                                  onChange={(e) =>
                                    updateTask(
                                      task.id,
                                      "status",
                                      e.target.value
                                    )
                                  }
                                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs ring-offset-background file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <option value="Not Started">
                                    Not Started
                                  </option>
                                  <option value="In Progress">
                                    In Progress
                                  </option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </TableCell>
                              <TableCell className="text-sm">
                                {task.deadline}
                              </TableCell>
                              <TableCell className="text-sm">
                                {task.hoursActual}/{task.hoursEstimated}
                              </TableCell>
                              <TableCell
                                className="text-sm max-w-32 truncate"
                                title={task.notes}
                              >
                                {task.notes}
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-1">
                                  <Button
                                    onClick={() => startEditing(task)}
                                    size="sm"
                                    variant="ghost"
                                    className="text-blue-600 hover:text-blue-800 p-1"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="text-red-600 hover:text-red-800 p-1"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Delete Task
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete
                                          &ldquo;{task.task}&rdquo;? This action
                                          cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>
                                          Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => deleteTask(task.id)}
                                          className="bg-red-600 hover:bg-red-700"
                                        >
                                          Delete Task
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </TableCell>
                            </>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "macro" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              High-Level Overview
            </h2>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Tasks</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {macroMetrics.totalTasks}
                      </p>
                    </div>
                    <Target className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Completion Rate</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {macroMetrics.completionRate}%
                      </p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">High Priority</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {macroMetrics.highPriorityTasks}
                      </p>
                    </div>
                    <Calendar className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Hours Variance</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {macroMetrics.totalActualHours -
                          macroMetrics.totalEstimatedHours >
                        0
                          ? "+"
                          : ""}
                        {macroMetrics.totalActualHours -
                          macroMetrics.totalEstimatedHours}
                        h
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Department Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tasks by Department</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(macroMetrics.departmentBreakdown).map(
                      ([dept, count]) => (
                        <div
                          key={dept}
                          className="flex justify-between items-center"
                        >
                          <span className="text-gray-700">{dept}</span>
                          <div className="flex items-center space-x-3">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{
                                  width: `${(count / macroMetrics.totalTasks) * 100}%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-800">
                              {count}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Status Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Completed</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{
                              width: `${(macroMetrics.completedTasks / macroMetrics.totalTasks) * 100}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-800">
                          {macroMetrics.completedTasks}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">In Progress</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${(macroMetrics.inProgressTasks / macroMetrics.totalTasks) * 100}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-800">
                          {macroMetrics.inProgressTasks}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Not Started</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gray-600 h-2 rounded-full"
                            style={{
                              width: `${((macroMetrics.totalTasks - macroMetrics.completedTasks - macroMetrics.inProgressTasks) / macroMetrics.totalTasks) * 100}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-800">
                          {macroMetrics.totalTasks -
                            macroMetrics.completedTasks -
                            macroMetrics.inProgressTasks}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Summary Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Executive Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-700">
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">
                      Team Performance
                    </h4>
                    <p>
                      Current completion rate is {macroMetrics.completionRate}%
                      with {macroMetrics.inProgressTasks} active tasks.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">
                      Resource Allocation
                    </h4>
                    <p>
                      Total effort: {macroMetrics.totalActualHours}h actual vs{" "}
                      {macroMetrics.totalEstimatedHours}h estimated.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">
                      Priority Focus
                    </h4>
                    <p>
                      {macroMetrics.highPriorityTasks} high-priority items
                      require immediate attention.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default MicroMacroManager;
