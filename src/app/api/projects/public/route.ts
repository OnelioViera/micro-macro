import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/lib/models/Project";

// GET /api/projects/public - Get all projects (public, no auth required)
export async function GET() {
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

    // Get all projects (without user filtering for public display)
    const projects = await Project.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Error fetching public projects:", error);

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
