import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/mongodb";
import Project from "@/lib/models/Project";
import Task from "@/lib/models/Task";

// GET /api/projects - Get all projects with their tasks (optimized for authenticated users)
export async function GET(request: NextRequest) {
  try {
    // Check if MongoDB URI is configured
    if (!process.env.MONGODB_URI) {
      console.error("MONGODB_URI environment variable is not set");
      return NextResponse.json(
        { error: "Database configuration missing" },
        { status: 500 }
      );
    }

    await connectDB();

    // Check if user is authenticated for full data
    const { userId } = await auth();
    const url = new URL(request.url);
    const includeTasks = url.searchParams.get("includeTasks") === "true";
    const userOnly = url.searchParams.get("userOnly") === "true";

    if (userId && includeTasks && userOnly) {
      // Get all projects for authenticated user with tasks (dashboard view)
      const projects = await Project.find({ userId })
        .sort({ createdAt: -1 })
        .lean();

      // Get all tasks for these projects in one query
      const projectIds = projects.map((p) => p._id);
      const tasks = await Task.find({ projectId: { $in: projectIds } }).lean();

      // Group tasks by project ID
      const tasksByProject = tasks.reduce(
        (acc, task) => {
          const projectId = task.projectId.toString();
          if (!acc[projectId]) acc[projectId] = [];
          acc[projectId].push(task);
          return acc;
        },
        {} as Record<string, typeof tasks>
      );

      // Add tasks to projects
      const projectsWithTasks = projects.map((project) => ({
        ...project,
        tasks:
          tasksByProject[
            (project._id as { toString: () => string }).toString()
          ] || [],
      }));

      return NextResponse.json({ projects: projectsWithTasks });
    } else if (includeTasks) {
      // Get all projects with tasks for landing page showcase (all users)
      const projects = await Project.find({}).sort({ createdAt: -1 }).lean();

      // Get all tasks for these projects in one query
      const projectIds = projects.map((p) => p._id);
      const tasks = await Task.find({ projectId: { $in: projectIds } }).lean();

      // Group tasks by project ID
      const tasksByProject = tasks.reduce(
        (acc, task) => {
          const projectId = task.projectId.toString();
          if (!acc[projectId]) acc[projectId] = [];
          acc[projectId].push(task);
          return acc;
        },
        {} as Record<string, typeof tasks>
      );

      // Add tasks to projects
      const projectsWithTasks = projects.map((project) => ({
        ...project,
        tasks:
          tasksByProject[
            (project._id as { toString: () => string }).toString()
          ] || [],
      }));

      return NextResponse.json({ projects: projectsWithTasks });
    } else {
      // Get all projects for public display on landing page (no tasks, lightweight)
      const projects = await Project.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ projects });
    }
  } catch (error) {
    console.error("Error fetching projects:", error);

    // Provide more specific error messages
    if (error instanceof Error && error.name === "MongoNetworkError") {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(request: NextRequest) {
  try {
    // Check if MongoDB URI is configured
    if (!process.env.MONGODB_URI) {
      console.error("MONGODB_URI environment variable is not set");
      return NextResponse.json(
        { error: "Database configuration missing" },
        { status: 500 }
      );
    }

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Project title is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.create({
      userId,
      title: title.trim(),
      description: description?.trim() || "",
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);

    // Provide more specific error messages
    if (error instanceof Error && error.name === "MongoNetworkError") {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
