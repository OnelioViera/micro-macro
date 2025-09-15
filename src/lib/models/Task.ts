import mongoose, { Document, Schema } from "mongoose";

export interface ITask extends Document {
  _id: string;
  projectId: string;
  employee: string;
  task: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema: Schema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project ID is required"],
      index: true,
    },
    employee: {
      type: String,
      required: [true, "Employee name is required"],
      trim: true,
      maxlength: [100, "Employee name cannot exceed 100 characters"],
    },
    task: {
      type: String,
      required: [true, "Task description is required"],
      trim: true,
      maxlength: [500, "Task description cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "in-progress", "completed"],
        message: "Status must be either pending, in-progress, or completed",
      },
      default: "pending",
    },
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "Priority must be either low, medium, or high",
      },
      default: "medium",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying by project
TaskSchema.index({ projectId: 1, createdAt: -1 });
TaskSchema.index({ projectId: 1, status: 1 });

export default mongoose.models.Task ||
  mongoose.model<ITask>("Task", TaskSchema);
