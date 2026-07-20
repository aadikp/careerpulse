import mongoose from 'mongoose';

// Sub-document schema for a single vectorized text chunk.
const chunkSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
    },
    // Array of floats returned by embedding model (e.g., 768-dim vector array).
    // Stored as plain array of Numbers for in-process cosine similarity calculation.
    embedding: {
      type: [Number],
      default: [],
    },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      default: '',
    },
    chunks: [chunkSchema],
  },
  { timestamps: true }
);

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
