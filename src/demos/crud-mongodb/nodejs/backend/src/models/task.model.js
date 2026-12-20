import mongoose from "mongoose";

/** The shape of a task document. Mongoose checks these rules before saving. */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [200, "Title must be 200 characters or less."],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      virtuals: true, // adds "id" (a string copy of _id)
      versionKey: false, // hides Mongoose's internal "__v" field
      transform: (doc, ret) => {
        delete ret._id; // the frontend only needs "id"
        return ret;
      },
    },
  },
);

/** The "tasks" collection. MongoDB creates it on the first insert. */
export const Task = mongoose.model("Task", taskSchema);
