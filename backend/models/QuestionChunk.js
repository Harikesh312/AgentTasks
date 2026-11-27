import mongoose from 'mongoose';

const questionChunkSchema = new mongoose.Schema(
  {
    questionId: {
      type: Number,
      required: true,
      index: true,
    },
    chunkIndex: {
      type: Number,
      required: true,
    },
    sourceFile: {
      type: String,
      required: true,
      default: 'context',
    },
    content: {
      type: String,
      required: true,
    },
    contentHash: {
      type: String,
      required: true,
      index: true,
    },
    tokenEstimate: {
      type: Number,
      default: 0,
    },
    embedding: {
      type: [Number],
      required: true,
    },
  },
  { timestamps: true }
);

questionChunkSchema.index({ questionId: 1, chunkIndex: 1 });

export default mongoose.model('QuestionChunk', questionChunkSchema);
