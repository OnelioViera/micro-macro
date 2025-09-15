import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/mongodb";
import Project from "@/lib/models/Project";
import Task from "@/lib/models/Task";

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, employee, task, status, priority, notes } = body;

    if (!projectId || !employee?.trim() || !task?.trim()) {
      return NextResponse.json(
        { error: "Project ID, employee, and task description are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify that the project belongs to the user
    const project = await Project.findOne({ _id: projectId, userId });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found or unauthorized" },
        { status: 404 }
      );
    }

    const newTask = await Task.create({
      projectId,
      employee: employee.trim(),
      task: task.trim(),
      status: status || "pending",
      priority: priority || "medium",
      notes: notes?.trim() || "",
    });

    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch (error) {
    console.error("Error creating task:", error);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
