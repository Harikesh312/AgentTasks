import express from 'express';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import agentRoutes from './routes/agent.js';
import evaluateRoutes from './routes/evaluate.js';
import discussRoutes from './routes/discuss.js';
import chatRoutes from './routes/chat.js';
import adminRoutes from './routes/admin.js';
import adminContestsRoutes from './routes/adminContests.js';
import questionsRoutes from './routes/questions.js';
import contestsRoutes from './routes/contests.js';
import { seedAdminAndQuestions } from './utils/seedAdmin.js';
import { ensureDiscussPostsSeeded } from './utils/seedDiscussPosts.js';
import { ensureContestsSeeded } from './utils/seedContests.js';
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === 'https://agenttasks-ux03.onrender.com' || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Simple Cookie Parser Middleware
app.use((req, res, next) => {
  req.cookies = {};
  if (req.headers.cookie) {
    req.headers.cookie.split(';').forEach(c => {
      const [key, ...rest] = c.split('=');
      req.cookies[key.trim()] = rest.join('=').trim();
    });
  }
  next();
});

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { message: 'Too many attempts, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/agent', evaluateRoutes);
app.use('/api/discuss', discussRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/contests', adminContestsRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/contests', contestsRoutes);
app.get('/api/health', (req, res) => {
  res.json({ ok: true, dbState: mongoose.connection.readyState });
});
const PORT = process.env.PORT || 5000;

// Do not accept requests until MongoDB is ready. Otherwise a login arriving
// during startup can fail while Mongoose is still buffering its query.
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
    await seedAdminAndQuestions();
    await ensureDiscussPostsSeeded();
    await ensureContestsSeeded();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Unable to start server:', err);
    process.exitCode = 1;
  }
};

startServer();
// Trigger restart
