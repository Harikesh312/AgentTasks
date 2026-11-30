import mongoose from 'mongoose';

const exampleSchema = new mongoose.Schema({
  input: { type: String, default: '' },
  output: { type: String, default: '' },
  explanation: { type: String, default: '' },
}, { _id: false });

const testCaseSchema = new mongoose.Schema({
  input: { type: String, default: '' },
  expectedOutput: { type: String, default: '' },
  isHidden: { type: Boolean, default: false },
}, { _id: false });

const contestProblemSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Expert'], default: 'Medium' },
  points: { type: Number, default: 100 },
  description: { type: String, required: true },
  constraints: [{ type: String }],
  examples: [exampleSchema],
  testCases: [testCaseSchema],
  starterCode: {
    javascript: { type: String, default: '' },
    python: { type: String, default: '' },
  },
}, { _id: false });

/* ── Question reference for admin-created contests ── */
const questionRefSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  questionNumericId: { type: Number },            // the Question.id field
  title: { type: String, default: '' },
  category: { type: String, default: '' },
  difficulty: { type: String, default: 'Medium' },
  points: { type: Number, default: 100 },
  order: { type: Number, default: 0 },
}, { _id: false });

const participantSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  registeredAt: { type: Date, default: Date.now },
}, { _id: false });

/* ── Contest settings sub-document ── */
const contestSettingsSchema = new mongoose.Schema({
  maxParticipants: { type: Number, default: 0 },              // 0 = unlimited
  registrationStart: { type: Date, default: null },
  registrationDeadline: { type: Date, default: null },
  lateRegistration: { type: Boolean, default: false },
  allowJoinAfterStart: { type: Boolean, default: true },
  negativeMarking: { type: Boolean, default: false },
  showResultsImmediately: { type: Boolean, default: true },
  showCorrectAnswers: { type: Boolean, default: true },
  leaderboardVisibility: { type: String, enum: ['public', 'participants', 'private'], default: 'public' },
}, { _id: false });

const contestSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    type: { type: String, default: 'Weekly' },            // Weekly / Biweekly / Monthly / Custom
    contestType: { type: String, enum: ['individual', 'team'], default: 'individual' },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    timeZone: { type: String, default: 'UTC' },
    duration: { type: String, default: '90 Minutes' },
    durationMs: { type: Number, default: 90 * 60 * 1000 },
    difficulty: { type: String, default: 'Medium' },
    status: {
      type: String,
      enum: ['draft', 'upcoming', 'live', 'completed'],
      default: 'draft',
    },
    description: { type: String, default: '' },
    instructions: { type: String, default: '' },
    bannerUrl: { type: String, default: '' },
    rules: [{ type: String }],
    scoring: { type: String, default: '' },
    initialParticipantsCount: { type: Number, default: 0 },
    participants: [participantSchema],

    // Legacy embedded problems (seed data)
    problems: [contestProblemSchema],

    // Admin-created: references to existing Question documents
    questionRefs: [questionRefSchema],

    // Settings
    settings: { type: contestSettingsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model('Contest', contestSchema);
