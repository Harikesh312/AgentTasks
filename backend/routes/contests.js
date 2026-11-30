import express from 'express';
import Contest from '../models/Contest.js';
import ContestSubmission from '../models/ContestSubmission.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { executeCode, compareOutputs, checkJavaScriptSyntax, runJavaScriptTestSuite } from '../utils/codeRunner.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

/**
 * Helper to optionally extract authenticated user without rejecting unauthenticated requests
 */
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) req.user = user;
    } catch {}
  }
  next();
};

/**
 * Compute real-time contest status from schedule (respecting draft status)
 */
function computeContestStatus(contest) {
  if (contest.status === 'draft') return 'draft';
  const now = Date.now();
  const startMs = new Date(contest.startTime).getTime();
  const endMs = new Date(contest.endTime).getTime();
  if (now < startMs) return 'upcoming';
  if (now >= startMs && now <= endMs) return 'live';
  return 'completed';
}

/**
 * Build starter code from a Question document (for AgentTasks DB questions)
 */
function buildStarterCodeFromQuestion(q) {
  const codeMap = q.buggyCode || q.slowCode || q.reviewCode || q.prototypeCode;
  let jsStarter = '';
  if (q.functionCode) {
    jsStarter = q.functionCode;
  } else if (codeMap && typeof codeMap === 'object') {
    jsStarter = Object.entries(codeMap)
      .map(([fname, content]) => `// === ${fname} ===\n${content}`)
      .join('\n\n');
  } else {
    jsStarter = `// ${q.title}\n// Type: ${q.type}\n// Write your solution below:\n\nfunction solve(input) {\n  \n}\n`;
  }

  return {
    javascript: jsStarter,
    python: `# ${q.title}\n# Write your solution below:\n\ndef solve(input_data):\n    pass\n`,
  };
}

/**
 * Resolve all problems for a contest (merging legacy embedded problems and admin-linked questionRefs)
 */
async function resolveContestProblems(contest) {
  const embedded = (contest.problems || []).map((p) => ({
    id: p.id,
    questionNumericId: null,
    isAgentQuestion: false,
    questionType: 'coding',
    category: 'Algorithm',
    title: p.title,
    difficulty: p.difficulty,
    points: p.points || 100,
    description: p.description,
    constraints: p.constraints || [],
    requirements: [],
    examples: p.examples || [],
    testCases: p.testCases || [],
    starterCode: p.starterCode || { javascript: '', python: '' },
  }));

  const refs = contest.questionRefs || [];
  if (refs.length === 0) return embedded;

  const numericIds = refs.map((r) => r.questionNumericId).filter((v) => v != null);
  const objectIds = refs.map((r) => r.questionId).filter(Boolean);

  const dbQuestions = await Question.find({
    $or: [
      ...(numericIds.length ? [{ id: { $in: numericIds } }] : []),
      ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
    ],
  }).lean();

  const byNumId = new Map(dbQuestions.map((q) => [q.id, q]));
  const byObjId = new Map(dbQuestions.map((q) => [String(q._id), q]));

  const resolvedRefs = refs
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((ref, idx) => {
      const q = byNumId.get(ref.questionNumericId) || byObjId.get(String(ref.questionId));
      if (!q) {
        return {
          id: ref.questionNumericId || idx + 1000,
          questionNumericId: ref.questionNumericId,
          isAgentQuestion: true,
          questionType: 'ui-generation',
          category: ref.category || 'General',
          title: ref.title || 'Untitled Question',
          difficulty: ref.difficulty || 'Medium',
          points: ref.points || 100,
          description: '',
          constraints: [],
          requirements: [],
          examples: [],
          testCases: [],
          starterCode: { javascript: '// Write your solution here\n', python: '# Write your solution here\n' },
        };
      }

      const normalizedTestCases = (q.testCases || []).map((tc) => ({
        input: typeof tc.input === 'string' ? tc.input : JSON.stringify(tc.input ?? ''),
        expectedOutput:
          typeof tc.expectedOutput === 'string' ? tc.expectedOutput : JSON.stringify(tc.expectedOutput ?? ''),
        isHidden: Boolean(tc.isHidden),
      }));

      const examples = normalizedTestCases
        .filter((tc) => !tc.isHidden)
        .slice(0, 2)
        .map((tc) => ({
          input: tc.input,
          output: tc.expectedOutput,
          explanation: '',
        }));

      return {
        id: q.id,
        questionNumericId: q.id,
        isAgentQuestion: true,
        questionType: q.type || 'ui-generation',
        category: q.category || ref.category || 'General',
        title: q.title,
        difficulty: q.difficulty,
        points: ref.points ?? 100,
        description: q.description,
        constraints: q.constraints || [],
        requirements: q.requirements || [],
        examples,
        testCases: normalizedTestCases,
        correctImplementation: q.correctImplementation || '',
        starterCode: buildStarterCodeFromQuestion(q),
      };
    });

  return [...embedded, ...resolvedRefs];
}

/**
 * GET /api/contests
 * Fetch all published contests categorized with real countdowns and registration states
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const contests = await Contest.find().sort({ startTime: 1 });
    const now = Date.now();
    const userId = req.user?._id;
    const isAdmin = req.user?.role === 'admin';

    const liveContests = [];
    const upcoming = [];
    const past = [];

    for (const c of contests) {
      // Never expose draft contests to regular users
      if (c.status === 'draft') continue;

      const isRegistered = userId
        ? c.participants.some((p) => p.userId && p.userId.equals(userId))
        : false;

      // Hide private contests unless user is registered or admin
      if (c.visibility === 'private' && !isRegistered && !isAdmin) continue;

      const startMs = new Date(c.startTime).getTime();
      const endMs = new Date(c.endTime).getTime();

      const currentStatus = computeContestStatus(c);

      // Persist automatic status transitions
      if (c.status !== currentStatus) {
        c.status = currentStatus;
        await c.save();
      }

      const totalParticipants = (c.initialParticipantsCount || 0) + (c.participants?.length || 0);
      const problemCount = (c.problems?.length || 0) + (c.questionRefs?.length || 0);
      const totalPoints =
        (c.problems || []).reduce((s, p) => s + (p.points || 0), 0) +
        (c.questionRefs || []).reduce((s, q) => s + (q.points || 0), 0);

      const remainingMs =
        currentStatus === 'live'
          ? Math.max(0, endMs - now)
          : currentStatus === 'upcoming'
          ? Math.max(0, startMs - now)
          : 0;

      const contestObj = {
        id: c.id,
        name: c.name,
        type: c.type,
        contestType: c.contestType || 'individual',
        visibility: c.visibility || 'public',
        date: c.startTime.toISOString(),
        endTime: c.endTime.toISOString(),
        startTime:
          c.startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC',
        timeZone: c.timeZone || 'UTC',
        duration: c.duration,
        durationMs: c.durationMs,
        problems: problemCount,
        totalPoints,
        participants: totalParticipants,
        difficulty: c.difficulty,
        status: currentStatus,
        remainingMs,
        description: c.description,
        instructions: c.instructions || '',
        bannerUrl: c.bannerUrl || '',
        rules: c.rules || [],
        scoring: c.scoring || '',
        settings: c.settings || {},
        isRegistered,
      };

      if (currentStatus === 'live') {
        liveContests.push(contestObj);
      } else if (currentStatus === 'upcoming') {
        upcoming.push(contestObj);
      } else {
        past.push(contestObj);
      }
    }

    res.json({
      liveContest: liveContests[0] || null,
      liveContests,
      upcomingContests: upcoming,
      pastContests: past,
    });
  } catch (err) {
    console.error('Error fetching contests:', err);
    res.status(500).json({ error: 'Failed to fetch contests', message: err.message });
  }
});

/**
 * GET /api/contests/user/stats
 * Get user contest rating, rank, and participation statistics
 */
router.get('/user/stats', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.json({
        rating: 1200,
        globalRank: '—',
        totalContests: 0,
        problemsSolved: 0,
      });
    }

    const submissions = await ContestSubmission.find({ userId });
    const acceptedSubmissions = submissions.filter((s) => s.verdict === 'Accepted');

    const solvedProblemKeys = new Set(acceptedSubmissions.map((s) => `${s.contestId}-${s.problemId}`));
    const participatedContestIds = new Set(submissions.map((s) => s.contestId));

    const registeredContests = await Contest.find({ 'participants.userId': userId });
    for (const c of registeredContests) {
      participatedContestIds.add(c.id);
    }

    const totalPoints = acceptedSubmissions.reduce((sum, s) => sum + (s.points || 0), 0);
    const calculatedRating = 1200 + Math.floor(totalPoints * 0.5);

    const allAccepted = await ContestSubmission.aggregate([
      { $match: { verdict: 'Accepted' } },
      { $group: { _id: '$userId', totalScore: { $sum: '$points' } } },
      { $sort: { totalScore: -1 } },
    ]);

    let globalRank = '—';
    const userIndex = allAccepted.findIndex((a) => a._id.equals(userId));
    if (userIndex !== -1) {
      globalRank = userIndex + 1;
    } else if (participatedContestIds.size > 0) {
      globalRank = allAccepted.length + 1;
    }

    res.json({
      rating: calculatedRating,
      globalRank,
      totalContests: participatedContestIds.size,
      problemsSolved: solvedProblemKeys.size,
    });
  } catch (err) {
    console.error('Error calculating user contest stats:', err);
    res.status(500).json({ error: 'Failed to calculate stats' });
  }
});

/**
 * GET /api/contests/leaderboard
 * Global leaderboard
 */
router.get('/leaderboard', async (req, res) => {
  try {
    const topSubmissions = await ContestSubmission.aggregate([
      { $match: { verdict: 'Accepted' } },
      {
        $group: {
          _id: '$userId',
          user: { $first: '$userName' },
          score: { $sum: '$points' },
          solved: { $addToSet: '$problemId' },
          totalTimeMs: { $sum: '$executionTimeMs' },
        },
      },
      {
        $project: {
          user: 1,
          score: 1,
          solved: { $size: '$solved' },
          totalTimeMs: 1,
        },
      },
      { $sort: { score: -1, solved: -1, totalTimeMs: 1 } },
      { $limit: 10 },
    ]);

    if (topSubmissions.length > 0) {
      const results = topSubmissions.map((s, index) => {
        const mins = Math.floor(s.totalTimeMs / 60000);
        const secs = Math.floor((s.totalTimeMs % 60000) / 1000);
        return {
          rank: index + 1,
          user: s.user || 'Contestant',
          score: s.score,
          solved: s.solved,
          time: `${mins}m ${secs}s`,
        };
      });
      return res.json(results);
    }

    res.json([]);
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

/**
 * GET /api/contests/:id/leaderboard
 * Contest-specific leaderboard respecting leaderboardVisibility setting
 */
router.get('/:id/leaderboard', optionalAuth, async (req, res) => {
  try {
    const contestId = Number(req.params.id);
    const contest = await Contest.findOne({ id: contestId }).lean();
    if (!contest) return res.status(404).json({ error: 'Contest not found' });

    const visibility = contest.settings?.leaderboardVisibility || 'public';
    const userId = req.user?._id;
    const isAdmin = req.user?.role === 'admin';
    const isRegistered = userId
      ? (contest.participants || []).some((p) => p.userId && String(p.userId) === String(userId))
      : false;

    if (visibility === 'private' && !isAdmin) {
      return res.json({ hidden: true, entries: [] });
    }
    if (visibility === 'participants' && !isRegistered && !isAdmin) {
      return res.json({ hidden: true, message: 'Leaderboard is visible to participants only', entries: [] });
    }

    const entries = await ContestSubmission.aggregate([
      { $match: { contestId } },
      {
        $group: {
          _id: '$userId',
          user: { $first: '$userName' },
          score: { $sum: '$points' },
          solvedProblems: {
            $addToSet: {
              $cond: [{ $eq: ['$verdict', 'Accepted'] }, '$problemId', null],
            },
          },
          totalTimeMs: { $sum: '$executionTimeMs' },
        },
      },
      {
        $project: {
          user: 1,
          score: 1,
          solved: {
            $size: {
              $filter: {
                input: '$solvedProblems',
                as: 'p',
                cond: { $ne: ['$$p', null] },
              },
            },
          },
          totalTimeMs: 1,
        },
      },
      { $sort: { score: -1, solved: -1, totalTimeMs: 1 } },
      { $limit: 50 },
    ]);

    const formatted = entries.map((e, i) => {
      const mins = Math.floor(e.totalTimeMs / 60000);
      const secs = Math.floor((e.totalTimeMs % 60000) / 1000);
      return {
        rank: i + 1,
        user: e.user || 'Contestant',
        score: e.score,
        solved: e.solved,
        time: `${mins}m ${secs}s`,
      };
    });

    res.json({ hidden: false, entries: formatted });
  } catch (err) {
    console.error('Contest leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch contest leaderboard' });
  }
});

/**
 * GET /api/contests/:id
 * Fetch single contest with assigned problems (embedded + linked Question refs) and user solving state
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const contestId = Number(req.params.id);
    const contest = await Contest.findOne({ id: contestId });
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const isAdmin = req.user?.role === 'admin';
    if (contest.status === 'draft' && !isAdmin) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const userId = req.user?._id;
    const now = Date.now();
    const startMs = new Date(contest.startTime).getTime();
    const endMs = new Date(contest.endTime).getTime();
    const currentStatus = computeContestStatus(contest);

    if (contest.status !== 'draft' && contest.status !== currentStatus) {
      contest.status = currentStatus;
      await contest.save();
    }

    const isRegistered = userId
      ? contest.participants.some((p) => p.userId && p.userId.equals(userId))
      : false;

    let userSubmissions = [];
    if (userId) {
      userSubmissions = await ContestSubmission.find({ contestId, userId }).sort({ createdAt: -1 });
    }

    const solvedProblemIds = new Set(
      userSubmissions.filter((s) => s.verdict === 'Accepted').map((s) => s.problemId)
    );
    const attemptedProblemIds = new Set(userSubmissions.map((s) => s.problemId));

    const resolvedProblems = await resolveContestProblems(contest);

    // Hide full problem payload before contest starts for non-admins
    const canViewProblems = isAdmin || currentStatus === 'live' || currentStatus === 'completed';

    const problems = canViewProblems
      ? resolvedProblems.map((p) => {
          const sampleCases = (p.testCases || [])
            .filter((tc) => !tc.isHidden)
            .map((tc) => ({ input: tc.input, expectedOutput: tc.expectedOutput }));

          let status = 'unsolved';
          if (solvedProblemIds.has(p.id)) status = 'solved';
          else if (attemptedProblemIds.has(p.id)) status = 'attempted';

          return {
            id: p.id,
            questionNumericId: p.questionNumericId,
            isAgentQuestion: p.isAgentQuestion,
            questionType: p.questionType,
            category: p.category,
            title: p.title,
            difficulty: p.difficulty,
            points: p.points,
            description: p.description,
            constraints: p.constraints,
            requirements: p.requirements,
            examples: p.examples,
            sampleTestCases: sampleCases,
            starterCode: p.starterCode,
            status,
          };
        })
      : [];

    const totalPoints = resolvedProblems.reduce((s, p) => s + (p.points || 0), 0);
    const remainingMs = currentStatus === 'live' ? Math.max(0, endMs - now) : 0;

    res.json({
      id: contest.id,
      name: contest.name,
      type: contest.type,
      contestType: contest.contestType || 'individual',
      visibility: contest.visibility || 'public',
      startTime: contest.startTime,
      endTime: contest.endTime,
      timeZone: contest.timeZone || 'UTC',
      duration: contest.duration,
      durationMs: contest.durationMs,
      difficulty: contest.difficulty,
      status: currentStatus,
      remainingMs,
      description: contest.description,
      instructions: contest.instructions || '',
      bannerUrl: contest.bannerUrl || '',
      rules: contest.rules || [],
      scoring: contest.scoring || '',
      totalPoints,
      settings: contest.settings || {},
      isRegistered,
      participantsCount: (contest.initialParticipantsCount || 0) + contest.participants.length,
      problemCount: resolvedProblems.length,
      problems,
      userSubmissions: userSubmissions.map((s) => ({
        id: s._id,
        problemId: s.problemId,
        language: s.language,
        verdict: s.verdict,
        passedCount: s.passedCount,
        totalCount: s.totalCount,
        executionTimeMs: s.executionTimeMs,
        points: s.points,
        createdAt: s.createdAt,
      })),
    });
  } catch (err) {
    console.error('Error fetching contest detail:', err);
    res.status(500).json({ error: 'Failed to fetch contest detail' });
  }
});

/**
 * POST /api/contests/:id/register
 * Register user for contest, enforcing settings (maxParticipants, deadlines, lateRegistration, allowJoinAfterStart)
 */
router.post('/:id/register', protect, async (req, res) => {
  try {
    const contestId = Number(req.params.id);
    const contest = await Contest.findOne({ id: contestId });
    if (!contest || contest.status === 'draft') {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const currentStatus = computeContestStatus(contest);
    if (currentStatus === 'completed') {
      return res.status(400).json({ error: 'This contest has already ended' });
    }

    const userId = req.user._id;
    const alreadyRegistered = contest.participants.some(
      (p) => p.userId && p.userId.equals(userId)
    );

    if (alreadyRegistered) {
      return res.json({
        success: true,
        message: 'You are already registered for this contest.',
        isRegistered: true,
        participantsCount: (contest.initialParticipantsCount || 0) + contest.participants.length,
      });
    }

    const settings = contest.settings || {};
    const now = Date.now();

    if (settings.maxParticipants > 0 && contest.participants.length >= settings.maxParticipants) {
      return res.status(400).json({ error: 'Registration failed: maximum participants limit reached.' });
    }

    if (settings.registrationStart && now < new Date(settings.registrationStart).getTime()) {
      return res.status(400).json({ error: 'Registration has not opened yet.' });
    }

    if (
      settings.registrationDeadline &&
      now > new Date(settings.registrationDeadline).getTime() &&
      !settings.lateRegistration
    ) {
      return res.status(400).json({ error: 'Registration deadline has passed.' });
    }

    if (currentStatus === 'live' && settings.allowJoinAfterStart === false) {
      return res.status(400).json({ error: 'Joining after the contest has started is not allowed.' });
    }

    contest.participants.push({ userId, registeredAt: new Date() });
    await contest.save();

    res.json({
      success: true,
      message: 'Successfully registered for the contest!',
      isRegistered: true,
      participantsCount: (contest.initialParticipantsCount || 0) + contest.participants.length,
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed', message: err.message });
  }
});

/**
 * POST /api/contests/:id/run
 * Run code against sample or custom test cases
 */
router.post('/:id/run', optionalAuth, async (req, res) => {
  const { problemId, language, code, customInput } = req.body;
  const contestId = Number(req.params.id);

  if (!code || !language) {
    return res.status(400).json({ error: 'Code and language are required' });
  }

  try {
    const contest = await Contest.findOne({ id: contestId });
    if (!contest || contest.status === 'draft') {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const resolvedProblems = await resolveContestProblems(contest);
    const problem = resolvedProblems.find((p) => p.id === Number(problemId));
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found in contest' });
    }

    // If customInput is provided, run only against custom input
    if (customInput !== undefined && customInput !== null && customInput !== '') {
      const execResult = await executeCode({ language, code, input: customInput });
      return res.json({
        status: execResult.status,
        verdict: execResult.verdict,
        stdout: execResult.stdout,
        stderr: execResult.stderr,
        executionTimeMs: execResult.executionTimeMs,
        isCustom: true,
      });
    }

    const sampleCases = (problem.testCases || []).filter((tc) => !tc.isHidden);
    if (sampleCases.length === 0) {
      // Syntax check fallback for AgentTasks questions without stdin/stdout test cases
      if (language === 'javascript') {
        const syn = await checkJavaScriptSyntax(code);
        return res.json({
          status: syn.valid ? 'success' : 'failed',
          verdict: syn.valid ? 'Accepted' : 'Compilation Error',
          totalTestCases: 1,
          passedTestCases: syn.valid ? 1 : 0,
          executionTimeMs: 10,
          testResults: [
            {
              index: 1,
              input: 'Syntax & Structure Validation',
              expectedOutput: 'Valid JS syntax',
              actualOutput: syn.valid ? 'Syntax check passed' : syn.error,
              passed: syn.valid,
              error: syn.error,
            },
          ],
        });
      }
      const execResult = await executeCode({ language, code, input: '' });
      return res.json({
        status: execResult.status,
        verdict: execResult.verdict,
        totalTestCases: 1,
        passedTestCases: execResult.status === 'success' ? 1 : 0,
        executionTimeMs: execResult.executionTimeMs,
        testResults: [
          {
            index: 1,
            input: '(no input)',
            expectedOutput: 'Clean execution',
            actualOutput: execResult.stderr || execResult.stdout || 'Executed cleanly',
            passed: execResult.status === 'success',
            error: execResult.stderr,
          },
        ],
      });
    }

    const testResults = [];
    let overallVerdict = 'Accepted';
    let totalTime = 0;

    for (let i = 0; i < sampleCases.length; i++) {
      const tc = sampleCases[i];
      const execResult = await executeCode({ language, code, input: tc.input });
      totalTime += execResult.executionTimeMs;

      if (execResult.status !== 'success') {
        overallVerdict = execResult.verdict;
        testResults.push({
          index: i + 1,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: execResult.stderr || execResult.stdout,
          passed: false,
          error: execResult.stderr,
        });
        break;
      }

      const passed = compareOutputs(execResult.stdout, tc.expectedOutput);
      if (!passed && overallVerdict === 'Accepted') {
        overallVerdict = 'Wrong Answer';
      }

      testResults.push({
        index: i + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execResult.stdout.trim(),
        passed,
      });
    }

    res.json({
      status: overallVerdict === 'Accepted' ? 'success' : 'failed',
      verdict: overallVerdict,
      totalTestCases: sampleCases.length,
      passedTestCases: testResults.filter((r) => r.passed).length,
      executionTimeMs: totalTime,
      testResults,
    });
  } catch (err) {
    console.error('Run code error:', err);
    res.status(500).json({ error: 'Execution failed', message: err.message });
  }
});

/**
 * POST /api/contests/:id/submit
 * Submit code against all test cases and record judging verdict
 */
router.post('/:id/submit', optionalAuth, async (req, res) => {
  const { problemId, language, code } = req.body;
  const contestId = Number(req.params.id);

  if (!req.user) {
    return res.status(401).json({
      error: 'Please log in to submit your solution and record your score',
      requireAuth: true,
    });
  }

  if (!code || !language) {
    return res.status(400).json({ error: 'Code and language are required' });
  }

  try {
    const contest = await Contest.findOne({ id: contestId });
    if (!contest || contest.status === 'draft') {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const currentStatus = computeContestStatus(contest);
    if (currentStatus === 'upcoming') {
      return res.status(403).json({ error: 'Contest has not started yet.' });
    }
    if (currentStatus === 'completed') {
      return res.status(403).json({ error: 'Contest has already ended. Submissions are closed.' });
    }

    // Check eligibility / registration
    const isRegistered = contest.participants.some(
      (p) => p.userId && p.userId.equals(req.user._id)
    );
    if (!isRegistered) {
      if (contest.settings?.allowJoinAfterStart === false) {
        return res.status(403).json({ error: 'You are not registered and late joining is disabled.' });
      }
      // Auto-register user if allowJoinAfterStart is true
      contest.participants.push({ userId: req.user._id, registeredAt: new Date() });
      await contest.save();
    }

    const resolvedProblems = await resolveContestProblems(contest);
    const problem = resolvedProblems.find((p) => p.id === Number(problemId));
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found in contest' });
    }

    const allTestCases = problem.testCases || [];
    let passedCount = 0;
    let totalCount = allTestCases.length;
    let overallVerdict = 'Accepted';
    let totalTime = 0;
    let failedDetails = null;

    if (allTestCases.length === 0) {
      // Fallback evaluation for testing/agent-type questions without explicit stdin/stdout testCases
      totalCount = 1;
      if (problem.questionType === 'testing' && problem.correctImplementation && language === 'javascript') {
        const syn = await checkJavaScriptSyntax(code);
        if (!syn.valid) {
          overallVerdict = 'Compilation Error';
          failedDetails = { testCaseNumber: 1, input: 'Test Suite', expectedOutput: 'Valid JS', actualOutput: syn.error };
        } else {
          const suiteRun = await runJavaScriptTestSuite(problem.correctImplementation, code);
          if (suiteRun.allPassed) {
            passedCount = 1;
          } else {
            overallVerdict = 'Wrong Answer';
            failedDetails = { testCaseNumber: 1, input: 'Test Suite', expectedOutput: 'All tests pass on correct implementation', actualOutput: `${suiteRun.failed || 1} failed` };
          }
        }
      } else {
        const execResult = await executeCode({ language, code, input: '' });
        totalTime = execResult.executionTimeMs;
        if (execResult.status === 'success' && code.trim().length > 10) {
          passedCount = 1;
        } else {
          overallVerdict = execResult.status !== 'success' ? execResult.verdict : 'Wrong Answer';
          failedDetails = {
            testCaseNumber: 1,
            input: '(submission check)',
            expectedOutput: 'Valid non-empty solution executing without errors',
            actualOutput: execResult.stderr || 'Empty or invalid solution',
          };
        }
      }
    } else {
      for (let i = 0; i < allTestCases.length; i++) {
        const tc = allTestCases[i];
        const execResult = await executeCode({ language, code, input: tc.input });
        totalTime += execResult.executionTimeMs;

        if (execResult.status !== 'success') {
          overallVerdict = execResult.verdict;
          failedDetails = {
            testCaseNumber: i + 1,
            isHidden: tc.isHidden,
            input: tc.isHidden ? '[Hidden Test Case]' : tc.input,
            expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
            actualOutput: execResult.stderr || execResult.stdout,
            error: execResult.stderr,
          };
          break;
        }

        const passed = compareOutputs(execResult.stdout, tc.expectedOutput);
        if (passed) {
          passedCount++;
        } else {
          overallVerdict = 'Wrong Answer';
          failedDetails = {
            testCaseNumber: i + 1,
            isHidden: tc.isHidden,
            input: tc.isHidden ? '[Hidden Test Case]' : tc.input,
            expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
            actualOutput: execResult.stdout.trim(),
          };
          break;
        }
      }
    }

    // Prevent duplicate full-points if already solved
    const existingAccepted = await ContestSubmission.findOne({
      contestId,
      problemId: problem.id,
      userId: req.user._id,
      verdict: 'Accepted',
    });

    let points = 0;
    if (overallVerdict === 'Accepted') {
      points = existingAccepted ? 0 : (problem.points || 100);
    } else if (contest.settings?.negativeMarking && !existingAccepted) {
      points = -Math.round((problem.points || 100) * 0.1);
    }

    const submission = await ContestSubmission.create({
      contestId,
      problemId: problem.id,
      userId: req.user._id,
      userName: req.user.name || 'Anonymous',
      language,
      code,
      verdict: overallVerdict,
      passedCount,
      totalCount,
      executionTimeMs: totalTime,
      points,
      details: failedDetails,
    });

    const hideResults = contest.settings?.showResultsImmediately === false;

    res.json({
      success: true,
      submissionId: submission._id,
      resultsHidden: hideResults,
      verdict: hideResults ? 'Submitted' : overallVerdict,
      passedCount: hideResults ? null : passedCount,
      totalCount: hideResults ? null : totalCount,
      executionTimeMs: totalTime,
      points: hideResults ? null : points,
      failedDetails: hideResults ? null : failedDetails,
    });
  } catch (err) {
    console.error('Submission error:', err);
    res.status(500).json({ error: 'Submission evaluation failed', message: err.message });
  }
});

export default router;
