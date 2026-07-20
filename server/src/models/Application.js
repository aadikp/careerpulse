import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  roleTitle: {
    type: String,
    required: true,
    trim: true,
  },
  jdText: {
    type: String,
    required: true,
  },
  stage: {
    type: String,
    enum: ['applied', 'interviewing', 'offered', 'rejected'],
    default: 'applied',
  },
  deadline: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  },
  gapAnalysis: {
    matchedSkills: [String],
    missingSkills: [String],
    suggestions: [String],
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
}, { timestamps: true });

export default mongoose.model('Application', applicationSchema);
