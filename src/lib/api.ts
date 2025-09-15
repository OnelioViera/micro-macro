// API utility functions for projects and tasks

export interface Project {
  _id: string;
  userId: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
}

export interface Task {
  _id: string;
  projectId: string;
  employee: string;
  task: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// Project API functions
export const projectApi = {
  // Get all projects
  async getAll(): Promise<Project[]> {
    const response = await fetch("/api/projects");
    if (!response.ok) {
      throw new Error("Failed to fetch projects");
    }
    const data = await response.json();
    return data.projects;
  },

  // Get all projects with tasks (optimized for authenticated users - dashboard view)
  async getAllWithTasks(): Promise<Project[]> {
    const response = await fetch(
      "/api/projects?includeTasks=true&userOnly=true"
    );
    if (!response.ok) {
      throw new Error("Failed to fetch projects with tasks");
    }
    const data = await response.json();
    return data.projects;
  },

  // Get a specific project with tasks
  async getById(id: string): Promise<Project> {
    const response = await fetch(`/api/projects/${id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch project");
    }
    const data = await response.json();
    return data.project;
  },

  // Create a new project
  async create(projectData: {
    title: string;
    description: string;
  }): Promise<Project> {
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(projectData),
    });
    if (!response.ok) {
      throw new Error("Failed to create project");
    }
    const data = await response.json();
    return data.project;
  },

  // Update a project
  async update(
    id: string,
    projectData: { title: string; description: string }
  ): Promise<Project> {
    const response = await fetch(`/api/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(projectData),
    });
    if (!response.ok) {
      throw new Error("Failed to update project");
    }
    const data = await response.json();
    return data.project;
  },

  // Delete a project
  async delete(id: string): Promise<void> {
    const response = await fetch(`/api/projects/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete project");
    }
  },
};

// Task API functions
export const taskApi = {
  // Create a new task
  async create(taskData: {
    projectId: string;
    employee: string;
    task: string;
    status?: string;
    priority?: string;
    notes?: string;
  }): Promise<Task> {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(taskData),
    });
    if (!response.ok) {
      throw new Error("Failed to create task");
    }
    const data = await response.json();
    return data.task;
  },

  // Update a task
  async update(
    id: string,
    taskData: Partial<{
      employee: string;
      task: string;
      status: string;
      priority: string;
      notes: string;
    }>
  ): Promise<Task> {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(taskData),
    });
    if (!response.ok) {
      throw new Error("Failed to update task");
    }
    const data = await response.json();
    return data.task;
  },

  // Delete a task
  async delete(id: string): Promise<void> {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete task");
    }
  },
};
