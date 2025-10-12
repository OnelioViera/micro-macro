"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { projectApi, type Project, type Task as DBTask } from "@/lib/api";
import {
  BarChart3,
  Users,
  Target,
  Briefcase,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
  PlayCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

interface ProjectWithTasks extends Project {
  tasks?: DBTask[];
}

interface ProjectSummary {
  id: string;
  title: string;
  description: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  highPriorityTasks: number;
  completionRate: number;
  status: "Not Started" | "In Progress" | "Completed" | "At Risk";
}

interface OverallJobDashboardProps {
  onBackToManagement: () => void;
}

const OverallJobDashboard: React.FC<OverallJobDashboardProps> = ({
  onBackToManagement,
}) => {
  const [projects, setProjects] = useState<ProjectWithTasks[]>([]);
  const [projectSummaries, setProjectSummaries] = useState<ProjectSummary[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);

  // Load all projects and their tasks
  useEffect(() => {
    const loadProjectsData = async () => {
      setIsLoading(true);
      try {
        const projectsWithTasks = await projectApi.getAllWithTasks();
        setProjects(projectsWithTasks);

        // Calculate project summaries
        const summaries: ProjectSummary[] = projectsWithTasks.map((project) => {
          const tasks = project.tasks || [];
          const totalTasks = tasks.length;
          const completedTasks = tasks.filter(
            (task) => task.status === "completed"
          ).length;
          const inProgressTasks = tasks.filter(
            (task) => task.status === "in-progress"
          ).length;
          const pendingTasks = tasks.filter(
            (task) => task.status === "pending"
          ).length;
          const highPriorityTasks = tasks.filter(
            (task) => task.priority === "high"
          ).length;
          const completionRate =
            totalTasks > 0
              ? Math.round((completedTasks / totalTasks) * 100)
              : 0;

          let status: ProjectSummary["status"] = "Not Started";
          if (totalTasks === 0) {
            status = "Not Started";
          } else if (completionRate === 100) {
            status = "Completed";
          } else if (inProgressTasks > 0) {
            status = "In Progress";
          } else if (highPriorityTasks > 0 && completionRate < 50) {
            status = "At Risk";
          }

          return {
            id: project._id,
            title: project.title,
            description: project.description,
            totalTasks,
            completedTasks,
            inProgressTasks,
            pendingTasks,
            highPriorityTasks,
            completionRate,
            status,
          };
        });

        setProjectSummaries(summaries);
      } catch (error) {
        console.error("Error loading projects:", error);
        toast.error("Failed to load projects data");
      } finally {
        setIsLoading(false);
      }
    };

    loadProjectsData();
  }, []);

  // Calculate overall metrics
  const overallMetrics = {
    totalProjects: projects.length,
    activeProjects: projectSummaries.filter((p) => p.status === "In Progress")
      .length,
    completedProjects: projectSummaries.filter((p) => p.status === "Completed")
      .length,
    atRiskProjects: projectSummaries.filter((p) => p.status === "At Risk")
      .length,
    totalTasks: projectSummaries.reduce((sum, p) => sum + p.totalTasks, 0),
    totalCompletedTasks: projectSummaries.reduce(
      (sum, p) => sum + p.completedTasks,
      0
    ),
    totalInProgressTasks: projectSummaries.reduce(
      (sum, p) => sum + p.inProgressTasks,
      0
    ),
    totalHighPriorityTasks: projectSummaries.reduce(
      (sum, p) => sum + p.highPriorityTasks,
      0
    ),
    overallCompletionRate:
      projectSummaries.length > 0
        ? Math.round(
            projectSummaries.reduce((sum, p) => sum + p.completionRate, 0) /
              projectSummaries.length
          )
        : 0,
  };

  const getStatusColor = (status: ProjectSummary["status"]) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      case "At Risk":
        return "bg-red-100 text-red-800";
      case "Not Started":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: ProjectSummary["status"]) => {
    switch (status) {
      case "Completed":
        return <CheckCircle className="w-4 h-4" />;
      case "In Progress":
        return <PlayCircle className="w-4 h-4" />;
      case "At Risk":
        return <AlertCircle className="w-4 h-4" />;
      case "Not Started":
        return <Clock className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">
                Loading Overall Dashboard...
              </h2>
              <p className="text-gray-500">
                Please wait while we analyze all your projects
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              onClick={onBackToManagement}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Management</span>
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">
              Overall Job Dashboard
            </h1>
          </div>
        </div>

        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Projects</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {overallMetrics.totalProjects}
                  </p>
                </div>
                <Briefcase className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Projects</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {overallMetrics.activeProjects}
                  </p>
                </div>
                <PlayCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Tasks</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {overallMetrics.totalTasks}
                  </p>
                </div>
                <Target className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Overall Progress</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {overallMetrics.overallCompletionRate}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-gray-700">Completed</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalProjects > 0 ? (overallMetrics.completedProjects / overallMetrics.totalProjects) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800 w-8">
                      {overallMetrics.completedProjects}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <PlayCircle className="w-4 h-4 text-blue-600" />
                    <span className="text-gray-700">In Progress</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalProjects > 0 ? (overallMetrics.activeProjects / overallMetrics.totalProjects) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800 w-8">
                      {overallMetrics.activeProjects}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700">At Risk</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-red-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalProjects > 0 ? (overallMetrics.atRiskProjects / overallMetrics.totalProjects) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800 w-8">
                      {overallMetrics.atRiskProjects}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Task Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Completed Tasks</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalTasks > 0 ? (overallMetrics.totalCompletedTasks / overallMetrics.totalTasks) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      {overallMetrics.totalCompletedTasks}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-700">In Progress Tasks</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalTasks > 0 ? (overallMetrics.totalInProgressTasks / overallMetrics.totalTasks) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      {overallMetrics.totalInProgressTasks}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-700">High Priority Tasks</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-red-600 h-2 rounded-full"
                        style={{
                          width: `${overallMetrics.totalTasks > 0 ? (overallMetrics.totalHighPriorityTasks / overallMetrics.totalTasks) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      {overallMetrics.totalHighPriorityTasks}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Projects Table */}
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Tasks</TableHead>
                    <TableHead>High Priority</TableHead>
                    <TableHead>Completion Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projectSummaries.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">
                            {project.title}
                          </div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {project.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}
                        >
                          {getStatusIcon(project.status)}
                          <span>{project.status}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${project.completionRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">
                            {project.completionRate}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="text-gray-900">
                            {project.completedTasks}/{project.totalTasks}
                          </div>
                          <div className="text-gray-500">
                            {project.inProgressTasks} in progress
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {project.highPriorityTasks > 0 ? (
                          <Badge variant="destructive">
                            {project.highPriorityTasks}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <span className="text-sm font-medium">
                            {project.completionRate}%
                          </span>
                          {project.completionRate === 100 && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Executive Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Executive Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-700">
              <div>
                <h4 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Overall Performance</span>
                </h4>
                <p>
                  You have {overallMetrics.totalProjects} projects with an
                  overall completion rate of{" "}
                  {overallMetrics.overallCompletionRate}%.
                  {overallMetrics.activeProjects > 0 &&
                    ` ${overallMetrics.activeProjects} projects are currently active.`}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Task Distribution</span>
                </h4>
                <p>
                  Total of {overallMetrics.totalTasks} tasks across all
                  projects, with {overallMetrics.totalCompletedTasks} completed
                  and {overallMetrics.totalInProgressTasks} currently in
                  progress.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>Priority Items</span>
                </h4>
                <p>
                  {overallMetrics.totalHighPriorityTasks > 0
                    ? `${overallMetrics.totalHighPriorityTasks} high-priority tasks require immediate attention.`
                    : "No high-priority tasks at this time."}
                  {overallMetrics.atRiskProjects > 0 &&
                    ` ${overallMetrics.atRiskProjects} projects are at risk.`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OverallJobDashboard;
