import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/lib/models/Project";
import Task from "@/lib/models/Task";

// DELETE /api/projects/cleanup - Remove sample project (one-time cleanup)
export async function DELETE() {
  try {
    await connectDB();

    // Find and delete the sample project
    const sampleProject = await Project.findOne({ title: "Sample Project" });
    
    if (sampleProject) {
      // Delete associated tasks first
      await Task.deleteMany({ projectId: sampleProject._id });
      
      // Delete the project
      await Project.deleteOne({ _id: sampleProject._id });
      
      return NextResponse.json({ 
        message: "Sample project deleted successfully",
        deletedProject: sampleProject.title 
      });
    } else {
      return NextResponse.json({ 
        message: "No sample project found" 
      });
    }
  } catch (error) {
    console.error("Error deleting sample project:", error);
    return NextResponse.json(
      { error: "Failed to delete sample project" },
      { status: 500 }
    );
  }
}


