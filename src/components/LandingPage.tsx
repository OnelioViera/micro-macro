"use client";

import React, { useState, useEffect, useRef } from "react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  Users,
  Calendar,
  Target,
  ArrowRight,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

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

interface DatabaseTask {
  _id?: string;
  id?: number;
  employee?: string;
  task?: string;
  department?: string;
  priority?: "High" | "Medium" | "Low";
  status?: "Not Started" | "In Progress" | "Completed";
  deadline?: string;
  hoursEstimated?: number;
  hoursActual?: number;
  notes?: string;
}

interface DatabaseProject {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  tasks?: DatabaseTask[];
}

const LandingPage = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isInitialized = useRef(false);
  const isUpdatingInternally = useRef(false);

  // Load jobs from database
  useEffect(() => {
    const loadJobs = async () => {
      try {
        // First try to fetch user-specific projects with tasks (for authenticated users)
        let response = await fetch("/api/projects?includeTasks=true");

        if (response.ok) {
          const data = await response.json();
          const projects = data.projects || [];

          // Convert database projects to landing page format
          const formattedJobs = projects.map((project: DatabaseProject) => ({
            id: project._id,
            title: project.title,
            description: project.description,
            createdAt: project.createdAt,
            tasks: (project.tasks || []).map(
              (task: DatabaseTask, index: number) => ({
                id: task._id || task.id || index,
                employee: task.employee || "",
                task: task.task || "",
                department: task.department || "General",
                priority: task.priority || "Medium",
                status: task.status || "Not Started",
                deadline: task.deadline || "",
                hoursEstimated: task.hoursEstimated || 0,
                hoursActual: task.hoursActual || 0,
                notes: task.notes || "",
              })
            ),
          }));

          setJobs(formattedJobs);
        } else {
          // If user-specific fails, try public projects endpoint
          response = await fetch("/api/projects");
          if (response.ok) {
            const data = await response.json();
            const projects = data.projects || [];

            // Convert database projects to landing page format
            const formattedJobs = projects.map((project: DatabaseProject) => ({
              id: project._id,
              title: project.title,
              description: project.description,
              createdAt: project.createdAt,
              tasks: (project.tasks || []).map(
                (task: DatabaseTask, index: number) => ({
                  id: task._id || task.id || index,
                  employee: task.employee || "",
                  task: task.task || "",
                  department: task.department || "General",
                  priority: task.priority || "Medium",
                  status: task.status || "Not Started",
                  deadline: task.deadline || "",
                  hoursEstimated: task.hoursEstimated || 0,
                  hoursActual: task.hoursActual || 0,
                  notes: task.notes || "",
                })
              ),
            }));

            setJobs(formattedJobs);
          } else {
            // Fallback to localStorage if API fails (user not authenticated)
            const savedJobs = localStorage.getItem("micro-macro-jobs");
            if (savedJobs) {
              setJobs(JSON.parse(savedJobs));
            } else {
              setJobs([]);
            }
          }
        }
      } catch {
        // Fallback to localStorage if API fails
        const savedJobs = localStorage.getItem("micro-macro-jobs");
        if (savedJobs) {
          setJobs(JSON.parse(savedJobs));
        } else {
          setJobs([]);
        }
      } finally {
        setIsLoading(false);
      }
    };

    // Load jobs initially
    loadJobs();

    // Also reload when the window regains focus (user comes back to tab)
    const handleFocus = () => {
      if (isInitialized.current) {
        loadJobs();
      }
    };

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

    // Listen for project creation events from dashboard
    const handleProjectCreated = () => {
      if (isInitialized.current && !isUpdatingInternally.current) {
        loadJobs();
      }
    };

    // Set up event listeners after a small delay to avoid initial load conflicts
    setTimeout(() => {
      isInitialized.current = true;
      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("jobsUpdated", handleJobsUpdate);
      window.addEventListener("projectCreated", handleProjectCreated);
      window.addEventListener("focus", handleFocus);
    }, 100);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("jobsUpdated", handleJobsUpdate);
      window.removeEventListener("projectCreated", handleProjectCreated);
      window.removeEventListener("focus", handleFocus);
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

  const getJobStats = (job: Job) => {
    const totalTasks = job.tasks.length;
    const completedTasks = job.tasks.filter(
      (t) => t.status === "Completed"
    ).length;
    const inProgressTasks = job.tasks.filter(
      (t) => t.status === "In Progress"
    ).length;
    const highPriorityTasks = job.tasks.filter(
      (t) => t.priority === "High"
    ).length;
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      highPriorityTasks,
      completionRate,
    };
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // CRUD functions

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Micro-Macro Manager
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Comprehensive task management with both detailed micro-level
              control and high-level macro insights. Manage your projects
              efficiently with our dual-view dashboard.
            </p>

            {/* Auth Buttons */}
            <div className="flex items-center justify-center space-x-4">
              <SignInButton mode="modal">
                <Button size="lg" className="px-8 py-3">
                  Sign In
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="outline" size="lg" className="px-8 py-3">
                  Sign Up
                </Button>
              </SignUpButton>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Micro Management
              </h3>
              <p className="text-gray-600">
                Detailed task tracking with employee assignments, deadlines, and
                progress monitoring.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Team Collaboration
              </h3>
              <p className="text-gray-600">
                Assign tasks to team members and track department-wise
                performance metrics.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Calendar className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Macro Overview
              </h3>
              <p className="text-gray-600">
                High-level analytics and insights to make strategic decisions
                and optimize workflow.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Jobs Showcase */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {jobs.length > 0 ? (
          <>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Active Projects
              </h2>
              <p className="text-lg text-gray-600">
                Here are the current projects being managed in the system
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {jobs.map((job) => {
                const stats = getJobStats(job);
                return (
                  <Card
                    key={job.id}
                    className="hover:shadow-lg transition-shadow duration-200"
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <Briefcase className="w-5 h-5 text-blue-600" />
                          <CardTitle className="text-lg">{job.title}</CardTitle>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {formatDate(job.createdAt)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        {job.description}
                      </p>
                    </CardHeader>
                    <CardContent>
                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {stats.totalTasks}
                          </div>
                          <div className="text-xs text-gray-500">
                            Total Tasks
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {stats.completionRate}%
                          </div>
                          <div className="text-xs text-gray-500">Complete</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>
                            {stats.completedTasks}/{stats.totalTasks}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${stats.completionRate}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Status Indicators */}
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-1">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          <span>{stats.completedTasks} Done</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-blue-500" />
                          <span>{stats.inProgressTasks} Active</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          <span>{stats.highPriorityTasks} High</span>
                        </div>
                      </div>

                      {/* Recent Tasks Preview */}
                      {job.tasks.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <h4 className="text-xs font-medium text-gray-700 mb-2">
                            Recent Tasks:
                          </h4>
                          <div className="space-y-1">
                            {job.tasks.slice(0, 2).map((task, index) => (
                              <div
                                key={task.id || `${job.id}-task-${index}`}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="truncate flex-1 mr-2">
                                  {task.task}
                                </span>
                                <Badge
                                  variant={getPriorityColor(task.priority)}
                                  className="text-xs px-1 py-0"
                                >
                                  {task.priority}
                                </Badge>
                              </div>
                            ))}
                            {job.tasks.length > 2 && (
                              <div className="text-xs text-gray-500">
                                +{job.tasks.length - 2} more tasks...
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* CTA Section */}
            <div className="text-center mt-16">
              <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-4">
                    Ready to manage your projects?
                  </h3>
                  <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                    Sign in to access the full dashboard with detailed task
                    management, team collaboration tools, and comprehensive
                    analytics.
                  </p>
                  <div className="flex items-center justify-center space-x-4">
                    <SignInButton mode="modal">
                      <Button
                        size="lg"
                        variant="secondary"
                        className="px-8 py-3"
                      >
                        Access Dashboard
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </SignInButton>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="bg-gray-100 rounded-full p-8 w-32 h-32 mx-auto mb-8 flex items-center justify-center">
              <Briefcase className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No Projects Yet
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Sign in to access the full dashboard where you can create and
              manage projects with advanced task management and team
              collaboration features.
            </p>
            <div className="flex items-center justify-center space-x-4 flex-wrap gap-4">
              <SignInButton mode="modal">
                <Button size="lg" className="px-8 py-3">
                  Sign In to Create Projects
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="outline" size="lg" className="px-8 py-3">
                  Sign Up
                </Button>
              </SignUpButton>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2025 Micro-Macro Manager. Built by Onelio Viera</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
