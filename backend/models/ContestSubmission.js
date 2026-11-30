import mongoose from 'mongoose';

const contestSubmissionSchema = new mongoose.Schema(
  {
    contestId: { type: Number, required: true, index: true },
    problemId: { type: Number, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userName: { type: String, default: 'Anonymous' },
    submissionType: {
      type: String,
      enum: ['code', 'question'],
      default: 'code',
    },
    questionType: { type: String, default: '' },
    language: { type: String, default: 'javascript' },
    code: { type: String, default: '' },
    files: { type: mongoose.Schema.Types.Mixed },
    typeData: { type: mongoose.Schema.Types.Mixed },
    verdict: {
      type: String,
      enum: ['Accepted', 'Partial', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'],
      required: true,
    },
    passedCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 },
    rawScore: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    penaltyApplied: { type: Number, default: 0 },
    feedback: { type: String, default: '' },
    metrics: { type: mongoose.Schema.Types.Mixed },
    details: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.model('ContestSubmission', contestSubmissionSchema);
