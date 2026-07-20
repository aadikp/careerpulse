import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema({
  strengths: { type: String, default: '' },
  gaps: { type: String, default: '' },
  suggestion: { type: String, default: '' },
}, { _id: false });

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  userAnswer: { type: String, default: '' },
  aiEvaluation: { type: evaluationSchema, default: () => ({}) },
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  questions: [questionSchema],
  status: {
    type: String,
    enum: ['in_progress', 'completed'],
    default: 'in_progress',
  },
  completedAt: {
    type: Date,
  },
}, { timestamps: true });

export default mongoose.model('Interview', interviewSchema);
