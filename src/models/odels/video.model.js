import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },

    videoFile: {
      type: String,
      required: [true, "Video file is required"],
    },

    thumbnail: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      default: 0,
      min: [0, "Duration cannot be negative"],
    },

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    visibility: {
      type: String,
      enum: ["public", "unlisted", "private"],
      default: "public",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for frequently used queries
videoSchema.index({ owner: 1, createdAt: -1 });
videoSchema.index({ visibility: 1, isPublished: 1, createdAt: -1 });

const Video = mongoose.model("Video", videoSchema);

export default Video;
