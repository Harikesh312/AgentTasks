import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Question from '../models/Question.js';
import questions from '../../frontend/src/data/questions.js';

dotenv.config();

async function syncQuestions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const ops = questions.map((q) => ({
      updateOne: {
        filter: { id: q.id },
        update: { $set: q },
        upsert: true,
      },
    }));
    const res = await Question.bulkWrite(ops);
    const total = await Question.countDocuments();
    console.log('Synced questions to MongoDB:', {
      matched: res.matchedCount,
      modified: res.modifiedCount,
      upserted: res.upsertedCount,
      totalInDB: total,
    });
    process.exit(0);
  } catch (err) {
    console.error('Question sync failed:', err);
    process.exit(1);
  }
}

syncQuestions();
