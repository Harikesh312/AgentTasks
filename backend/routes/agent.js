import express from 'express';
import dotenv from 'dotenv';
import { runAgenticWorkflow } from '../services/agentOrchestrator.js';

dotenv.config();

const router = express.Router();

// POST /api/agent/generate
router.post('/generate', async (req, res) => {
  const { prompt, context, questionType, questionId } = req.body;
  const type = questionType || 'ui-generation';

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const abortController = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  const sendEvent = (event, data) => {
    if (res.writableEnded || abortController.signal.aborted) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const result = await runAgenticWorkflow({
      prompt,
      context,
      questionType: type,
      questionId,
      sendEvent,
      signal: abortController.signal,
    });

    if (result.aborted || abortController.signal.aborted) {
      if (!res.writableEnded) res.end();
      return;
    }

    sendEvent('complete', {
      phase: 'complete',
      message: 'Done!',
      files: result.files,
      explanation: result.explanation,
      previewHtml: result.previewHtml,
      rawResponse: result.rawResponse,
      questionType: type,
      typeData: result.typeData,
      agentSteps: result.agentSteps,
      summaryTitle: result.summaryTitle,
    });

    if (!res.writableEnded) {
      res.write('event: done\ndata: {}\n\n');
      res.end();
    }
  } catch (error) {
    if (abortController.signal.aborted || error.name === 'AbortError') {
      if (!res.writableEnded) res.end();
      return;
    }
    console.error('Agent generation error:', error);
    sendEvent('error', {
      phase: 'error',
      message: error.message || 'An error occurred while generating the response',
    });
    if (!res.writableEnded) res.end();
  }
});

export default router;
