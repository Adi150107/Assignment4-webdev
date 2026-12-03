import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"]
    },
    content: {
      type: String,
      required: [true, "Note content is required"],
      trim: true
    },
    category: {
      type: String,
      trim: true,
      default: "general"
    },
    pinned: {
      type: Boolean,
      default: false
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

noteSchema.index({ owner: 1, createdAt: -1 });

const Note = mongoose.model("Note", noteSchema);

export default Note;
