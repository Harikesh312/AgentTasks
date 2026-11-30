import express from 'express';
import Contest from '../models/Contest.js';
import ContestSubmission from '../models/ContestSubmission.js';
import Question from '../models/Question.js';
import { protect } from '../middleware/auth.js';
import { admin } from '../middleware/admin.js';

const router = express.Router();

// All routes require auth + admin
router.use(protect);
router.use(admin);

/* ── Helper: next auto-increment contest id ── */
async function nextContestId() {
  const last = await Contest.findOne().sort({ id: -1 }).lean();
  return (last?.id || 0) + 1;
}

/* ── Helper: compute status from dates ── */
function computeStatus(startTime, endTime, currentStatus) {
  if (currentStatus === 'draft') return 'draft';
  const now = Date.now();
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'live';
  return 'completed';
}

/* ── Utility: format duration ── */
function formatDuration(ms) {
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin} Minute${totalMin === 1 ? '' : 's'}`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (m === 0) return `${h} Hour${h > 1 ? 's' : ''}`;
  return `${h}h ${m}m`;
}

/* ──────────────────────────────────────────────
   GET /api/admin/contests/questions/available
   Get questions from the Question collection for selection
   (Placed before /:id to avoid param collision)
   ────────────────────────────────────────────── */
router.get('/questions/available', async (req, res) => {
  try {
    const questions = await Question.find(
      {},
      'id title difficulty category type description requirements constraints testCases buggyCode functionCode functionSpec slowCode performanceTarget reviewCode prototypeCode scalingScenario'
    )
      .sort({ id: 1 })
      .lean();
    res.json(questions);
  } catch (err) {
    console.error('Fetch available questions error:', err);
    res.status(500).json({ message: 'Failed to fetch questions' });
  }
});

/* ──────────────────────────────────────────────
   GET /api/admin/contests
   List all contests with real-time status & summary stats
   ────────────────────────────────────────────── */
router.get('/', async (req, res) => {
  try {
    const contests = await Contest.find().sort({ createdAt: -1 });
    const result = [];

    for (const c of contests) {
      const computed = computeStatus(c.startTime, c.endTime, c.status);
      if (c.status !== 'draft' && c.status !== computed) {
        c.status = computed;
        await c.save();
      }

      const questionCount = (c.questionRefs?.length || 0) + (c.problems?.length || 0);
      const totalParticipants = (c.initialParticipantsCount || 0) + (c.participants?.length || 0);
      const totalPoints =
        (c.questionRefs || []).reduce((s, q) => s + (q.points || 0), 0) +
        (c.problems || []).reduce((s, p) => s + (p.points || 0), 0);

      result.push({
        _id: c._id,
        id: c.id,
        name: c.name,
        description: c.description,
        instructions: c.instructions,
        bannerUrl: c.bannerUrl || '',
        type: c.type,
        contestType: c.contestType || 'individual',
        visibility: c.visibility || 'public',
        startTime: c.startTime,
        endTime: c.endTime,
        timeZone: c.timeZone || 'UTC',
        duration: c.duration,
        durationMs: c.durationMs,
        difficulty: c.difficulty,
        status: computed,
        questionCount,
        totalParticipants,
        totalPoints,
        settings: c.settings,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      });
    }

    const total = result.length;
    const upcoming = result.filter((c) => c.status === 'upcoming').length;
    const active = result.filter((c) => c.status === 'live').length;
    const completed = result.filter((c) => c.status === 'completed').length;
    const draft = result.filter((c) => c.status === 'draft').length;

    res.json({ contests: result, stats: { total, upcoming, active, completed, draft } });
  } catch (err) {
    console.error('Admin contests list error:', err);
    res.status(500).json({ message: 'Failed to fetch contests' });
  }
});

/* ──────────────────────────────────────────────
   GET /api/admin/contests/:id
   Full contest detail with participants & leaderboard
   ────────────────────────────────────────────── */
router.get('/:id', async (req, res) => {
  try {
    const contest = await Contest.findOne({ id: Number(req.params.id) })
      .populate('participants.userId', 'name email username')
      .lean();

    if (!contest) return res.status(404).json({ message: 'Contest not found' });

    const status = computeStatus(contest.startTime, contest.endTime, contest.status);
    const totalParticipants = (contest.initialParticipantsCount || 0) + (contest.participants?.length || 0);

    // Enrich questionRefs with latest Question data if available
    const refIds = (contest.questionRefs || []).map((r) => r.questionNumericId).filter(Boolean);
    const dbQuestions = refIds.length
      ? await Question.find({ id: { $in: refIds } }, 'id title difficulty category type description').lean()
      : [];
    const qMap = new Map(dbQuestions.map((q) => [q.id, q]));

    const enrichedQuestionRefs = (contest.questionRefs || []).map((r) => {
      const q = qMap.get(r.questionNumericId);
      return {
        ...r,
        title: q?.title || r.title,
        difficulty: q?.difficulty || r.difficulty,
        category: r.category || q?.category || q?.type || '',
      };
    });

    // Submission leaderboard stats
    const submissionStats = await ContestSubmission.aggregate([
      { $match: { contestId: contest.id } },
      {
        $group: {
          _id: '$userId',
          userName: { $first: '$userName' },
          totalPoints: { $sum: '$points' },
          acceptedCount: { $sum: { $cond: [{ $eq: ['$verdict', 'Accepted'] }, 1, 0] } },
          submissions: { $sum: 1 },
          totalTimeMs: { $sum: '$executionTimeMs' },
        },
      },
      { $sort: { totalPoints: -1, acceptedCount: -1, totalTimeMs: 1 } },
    ]);

    res.json({
      ...contest,
      questionRefs: enrichedQuestionRefs,
      status,
      totalParticipants,
      submissionStats,
    });
  } catch (err) {
    console.error('Admin contest detail error:', err);
    res.status(500).json({ message: 'Failed to fetch contest detail' });
  }
});

/* ──────────────────────────────────────────────
   POST /api/admin/contests
   Create a new contest
   ────────────────────────────────────────────── */
router.post('/', async (req, res) => {
  try {
    const {
      name, description, instructions, bannerUrl, type, contestType, visibility,
      startTime, endTime, timeZone, difficulty, status,
      rules, scoring, questionRefs, settings,
    } = req.body;

    if (!name || !name.trim() || !startTime || !endTime) {
      return res.status(400).json({ message: 'Name, start time, and end time are required' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid start or end date/time' });
    }
    if (end <= start) {
      return res.status(400).json({ message: 'End date/time must be later than start date/time' });
    }

    const durationMs = end.getTime() - start.getTime();
    const durationStr = formatDuration(durationMs);
    const id = await nextContestId();

    const finalStatus = status === 'draft' ? 'draft' : computeStatus(start, end, 'upcoming');

    const contest = await Contest.create({
      id,
      name: name.trim(),
      description: description || '',
      instructions: instructions || '',
      bannerUrl: bannerUrl || '',
      type: type || 'Custom',
      contestType: contestType || 'individual',
      visibility: visibility || 'public',
      startTime: start,
      endTime: end,
      timeZone: timeZone || 'UTC',
      duration: durationStr,
      durationMs,
      difficulty: difficulty || 'Medium',
      status: finalStatus,
      rules: Array.isArray(rules) ? rules : [],
      scoring: scoring || '',
      questionRefs: (questionRefs || []).map((q, i) => ({
        questionId: q.questionId,
        questionNumericId: q.questionNumericId,
        title: q.title,
        category: q.category || '',
        difficulty: q.difficulty || 'Medium',
        points: Math.max(0, Number(q.points) || 100),
        order: i,
      })),
      settings: settings || {},
    });

    res.status(201).json({ message: 'Contest created successfully', contest });
  } catch (err) {
    console.error('Create contest error:', err);
    res.status(500).json({ message: 'Failed to create contest', error: err.message });
  }
});

/* ──────────────────────────────────────────────
   PUT /api/admin/contests/:id
   Update contest
   ────────────────────────────────────────────── */
router.put('/:id', async (req, res) => {
  try {
    const contest = await Contest.findOne({ id: Number(req.params.id) });
    if (!contest) return res.status(404).json({ message: 'Contest not found' });

    const {
      name, description, instructions, bannerUrl, type, contestType, visibility,
      startTime, endTime, timeZone, difficulty, status,
      rules, scoring, questionRefs, settings,
    } = req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Contest name cannot be empty' });
    }

    const nextStart = startTime ? new Date(startTime) : contest.startTime;
    const nextEnd = endTime ? new Date(endTime) : contest.endTime;

    if (isNaN(nextStart.getTime()) || isNaN(nextEnd.getTime())) {
      return res.status(400).json({ message: 'Invalid start or end date/time' });
    }
    if (nextEnd <= nextStart) {
      return res.status(400).json({ message: 'End date/time must be later than start date/time' });
    }

    contest.startTime = nextStart;
    contest.endTime = nextEnd;
    contest.durationMs = nextEnd.getTime() - nextStart.getTime();
    contest.duration = formatDuration(contest.durationMs);

    if (name !== undefined) contest.name = name.trim();
    if (description !== undefined) contest.description = description;
    if (instructions !== undefined) contest.instructions = instructions;
    if (bannerUrl !== undefined) contest.bannerUrl = bannerUrl;
    if (type !== undefined) contest.type = type;
    if (contestType !== undefined) contest.contestType = contestType;
    if (visibility !== undefined) contest.visibility = visibility;
    if (timeZone !== undefined) contest.timeZone = timeZone;
    if (difficulty !== undefined) contest.difficulty = difficulty;
    if (rules !== undefined) contest.rules = Array.isArray(rules) ? rules : [];
    if (scoring !== undefined) contest.scoring = scoring;

    if (status !== undefined) {
      contest.status = status === 'draft' ? 'draft' : computeStatus(nextStart, nextEnd, 'upcoming');
    } else if (contest.status !== 'draft') {
      contest.status = computeStatus(nextStart, nextEnd, contest.status);
    }

    if (questionRefs !== undefined) {
      contest.questionRefs = questionRefs.map((q, i) => ({
        questionId: q.questionId,
        questionNumericId: q.questionNumericId,
        title: q.title,
        category: q.category || '',
        difficulty: q.difficulty || 'Medium',
        points: Math.max(0, Number(q.points) || 0),
        order: i,
      }));
    }

    if (settings !== undefined) {
      contest.settings = { ...(contest.settings?.toObject?.() || {}), ...settings };
    }

    await contest.save();
    res.json({ message: 'Contest updated successfully', contest });
  } catch (err) {
    console.error('Update contest error:', err);
    res.status(500).json({ message: 'Failed to update contest', error: err.message });
  }
});

/* ──────────────────────────────────────────────
   PUT /api/admin/contests/:id/questions
   Update/reorder contest questions & points
   ────────────────────────────────────────────── */
router.put('/:id/questions', async (req, res) => {
  try {
    const contest = await Contest.findOne({ id: Number(req.params.id) });
    if (!contest) return res.status(404).json({ message: 'Contest not found' });

    const { questionRefs } = req.body;
    if (!Array.isArray(questionRefs)) {
      return res.status(400).json({ message: 'questionRefs array is required' });
    }

    contest.questionRefs = questionRefs.map((q, i) => ({
      questionId: q.questionId,
      questionNumericId: q.questionNumericId,
      title: q.title,
      category: q.category || '',
      difficulty: q.difficulty || 'Medium',
      points: Math.max(0, Number(q.points) || 0),
      order: i,
    }));

    await contest.save();
    res.json({ message: 'Contest questions updated', questionRefs: contest.questionRefs });
  } catch (err) {
    console.error('Update contest questions error:', err);
    res.status(500).json({ message: 'Failed to update contest questions' });
  }
});

/* ──────────────────────────────────────────────
   DELETE /api/admin/contests/:id
   ────────────────────────────────────────────── */
router.delete('/:id', async (req, res) => {
  try {
    const contest = await Contest.findOne({ id: Number(req.params.id) });
    if (!contest) return res.status(404).json({ message: 'Contest not found' });

    await Contest.deleteOne({ _id: contest._id });
    await ContestSubmission.deleteMany({ contestId: contest.id });

    res.json({ message: 'Contest deleted successfully' });
  } catch (err) {
    console.error('Delete contest error:', err);
    res.status(500).json({ message: 'Failed to delete contest' });
  }
});

/* ──────────────────────────────────────────────
   POST /api/admin/contests/:id/duplicate
   ────────────────────────────────────────────── */
router.post('/:id/duplicate', async (req, res) => {
  try {
    const original = await Contest.findOne({ id: Number(req.params.id) }).lean();
    if (!original) return res.status(404).json({ message: 'Contest not found' });

    const newId = await nextContestId();
    const { _id, __v, createdAt, updatedAt, participants, ...rest } = original;

    const duplicate = await Contest.create({
      ...rest,
      id: newId,
      name: `${original.name} (Copy)`,
      status: 'draft',
      participants: [],
      initialParticipantsCount: 0,
    });

    res.status(201).json({ message: 'Contest duplicated successfully', contest: duplicate });
  } catch (err) {
    console.error('Duplicate contest error:', err);
    res.status(500).json({ message: 'Failed to duplicate contest' });
  }
});

export default router;
