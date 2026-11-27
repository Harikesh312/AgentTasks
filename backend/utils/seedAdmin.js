import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Question from '../models/Question.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const seedAdminAndQuestions = async () => {
  try {
    // 1. Seed Admin
    const adminEmail = 'priyarwt@gmail.com';
    const adminExists = await User.findOne({ email: adminEmail });

    if (!adminExists) {
      console.log('Seeding admin user...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('priyah@4123', salt);

      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
      });
      console.log('Admin user seeded.');
    } else if (adminExists.role !== 'admin') {
      adminExists.role = 'admin';
      await adminExists.save();
      console.log('User upgraded to admin.');
    }

    // 2. Seed or sync missing/upgraded questions from frontend/src/data/questions.js
    const questionsModulePath = path.resolve(__dirname, '../../frontend/src/data/questions.js');
    const fileUrl = 'file://' + questionsModulePath.replace(/\\/g, '/');
    const { default: questionsArray } = await import(fileUrl);

    const existingCount = await Question.countDocuments();
    if (existingCount === 0) {
      console.log('Seeding initial questions from data file...');
      await Question.insertMany(questionsArray);
      console.log(`Seeded ${questionsArray.length} questions.`);
    } else {
      // Ensure any newly added questions (e.g. IDs >= 89) are automatically inserted on boot
      const existingIds = new Set(
        (await Question.find({}, { id: 1, _id: 0 }).lean()).map((q) => q.id)
      );
      const missing = questionsArray.filter((q) => !existingIds.has(q.id));
      if (missing.length > 0) {
        await Question.insertMany(missing);
        console.log(`Synced ${missing.length} new questions into MongoDB.`);
      }
    }
  } catch (error) {
    console.error('Error in seedAdminAndQuestions:', error);
  }
};
