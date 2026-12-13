import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const ALLOWED_MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
};

function getStandardAi() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getDecisionsAi() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatApiError(err: unknown): { status: number; message: string; code?: string } {
  const errorObj = err as { status?: number; code?: number | string; message?: string };
  const rawMessage = errorObj?.message || 'Unexpected error communicating with Gemini API.';
  const status = typeof errorObj?.status === 'number'
    ? errorObj.status
    : typeof errorObj?.code === 'number' && errorObj.code >= 400 && errorObj.code < 600
      ? errorObj.code
      : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      code: 'AUTH_ERROR',
      message: 'API key was rejected or lacks permission for this model. Check your API key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.toLowerCase().includes('billing')) {
    return {
      status: 429,
      code: 'QUOTA_OR_BILLING',
      message: 'Quota exceeded or this agent requires a billing-enabled API key. Select a paid API key in Settings > Secrets.',
    };
  }
  return { status, message: rawMessage };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    apiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// 1. Document & File Analysis using gemini-4-hydrogen
app.post('/api/analyze-doc', upload.single('file'), async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to analyze uploaded files.',
      });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Please upload a PDF, DOCX, XLSX, PPTX, CSV, or TXT file.' });
      return;
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const resolvedMime = ALLOWED_MIME_TYPES[ext] || file.mimetype;
    if (!Object.values(ALLOWED_MIME_TYPES).includes(resolvedMime)) {
      res.status(400).json({
        error: `Unsupported file type (${ext || file.mimetype}). Supported formats: .pdf, .docx, .xlsx, .pptx, .csv, .txt.`,
      });
      return;
    }

    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const subjectHint = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'ICSE Classes 9-10';

    const filePart = {
      inlineData: {
        mimeType: resolvedMime,
        data: file.buffer.toString('base64'),
      },
    };

    if (question) {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            filePart,
            {
              text: `You are an educational study analyst for ConceptVerse (${subjectHint}). Answer the student's question grounded strictly in the attached document. Quote or cite specific sections, tables, or formulas from the document when relevant. If the answer is not in the document, state that clearly.\n\nStudent question: ${question}`,
            },
          ],
        },
      });

      res.json({
        mode: 'qa',
        fileName: file.originalname,
        mimeType: resolvedMime,
        answer: response.text ?? 'No response text generated.',
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          filePart,
          {
            text: `Analyze this study document for an ICSE Classes 9–10 student (${subjectHint}). Extract an accurate summary, key learning points, formulas/equations or structured data rows, key vocabulary terms, and 3 grounded revision questions with answers based strictly on the document.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            detectedSubject: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            extractedItems: {
              type: Type.ARRAY,
              description: 'Formulas, equations, dates, or structured data items from the file',
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  value: { type: Type.STRING },
                },
              },
            },
            studyQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      mode: 'structured',
      fileName: file.originalname,
      mimeType: resolvedMime,
      analysis: parsed,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 2. Calibrated Rubric Scoring, Yes/No Gates & Classification via Gemini Decision 1
app.post('/api/decisions/evaluate', async (req, res) => {
  try {
    const decisionsAi = getDecisionsAi();
    if (!decisionsAi) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to run calibrated rubric scoring.',
      });
      return;
    }

    const { conceptTitle, referenceSummary, studentExplanation, mode } = req.body ?? {};
    if (typeof studentExplanation !== 'string' || studentExplanation.trim().length < 8) {
      res.status(400).json({ error: 'Please enter at least a sentence (8+ characters) to evaluate.' });
      return;
    }

    if (mode === 'sort_query') {
      const result = await decisionsAi.decisions.create({
        model: 'gemini-decision-1',
        input: studentExplanation.trim(),
        questions: {
          subject_route: {
            type: 'choice',
            instructions: 'Which ICSE Classes 9-10 subject best matches this student question or topic?',
            criteria: {
              mathematics: 'Algebra, geometry, trigonometry, mensuration, statistics, probability, or coordinate geometry.',
              physics: 'Motion, force, optics, mirrors, lenses, electricity, magnetism, sound, heat, or calorimetry.',
              chemistry: 'Atoms, periodic table, bonding, equations, acids/bases/salts, electrolysis, gas laws, or organic chemistry.',
              biology: 'Cells, tissues, plants, photosynthesis, respiration, human body systems, skin, health, or ecology.',
              english: 'Grammar, composition, essays, letters, poetry, prose, drama, or literary devices.',
              robotics_ai: 'Python programming, algorithms, flowcharts, logic gates, binary, Arduino, ESP32, sensors, or AI/ML.',
              other: 'Outside these school subjects.',
            },
          },
          difficulty_tier: {
            type: 'score',
            instructions: 'How conceptually demanding is this student question for a Class 9-10 learner?',
            criteria: [
              'Foundational recall or basic definition',
              'Standard conceptual understanding with one principle',
              'Multi-step application or numerical problem solving',
              'Advanced synthesis or higher-order analytical reasoning',
            ],
          },
          needs_virtual_lab: {
            type: 'noul',
            instructions: 'Would an interactive virtual laboratory simulation help the student understand this topic better than text alone?',
            criteria: {
              true_description: 'Involves dynamic physical, chemical, biological, mathematical, or circuit behavior best seen interactively.',
              false_description: 'Primarily textual, historical, grammatical, or literary analysis.',
            },
          },
        },
      });

      if (!result.answers) {
        res.status(400).json({ error: 'Decision engine could not score this input (content may have been filtered).' });
        return;
      }

      res.json({
        mode: 'sort_query',
        model: 'gemini-decision-1',
        answers: result.answers,
      });
      return;
    }

    // Default: Teach It Back calibrated rubric evaluation
    const payload = {
      concept: String(conceptTitle || 'General Science / Math Concept'),
      reference: String(referenceSummary || ''),
      student_explanation: studentExplanation.trim(),
    };

    const rubricLevels = [
      'Needs Review: explanation is off-topic, blank, or fundamentally incorrect.',
      'Emerging: mentions a keyword or partial idea but misses core mechanism or contains major errors.',
      'Developing: explains the main idea partially but omits key conditions, units, or cause-and-effect.',
      'Proficient: accurate, clear explanation covering the core principle with correct terminology.',
      'Mastery: thorough, scientifically precise explanation connecting mechanism, conditions, and clear reasoning.',
    ];

    const result = await decisionsAi.decisions.create({
      model: 'gemini-decision-1',
      input: [{ type: 'text', text: JSON.stringify(payload) }],
      questions: {
        mastery_rubric: {
          type: 'score',
          instructions: 'Rate how accurately and completely `student_explanation` explains `concept` relative to `reference`.',
          criteria: rubricLevels,
        },
        scientifically_accurate: {
          type: 'noul',
          instructions: 'Is `student_explanation` free of major scientific or mathematical misconceptions?',
          criteria: {
            true_description: 'Statements are accurate for school-level ICSE understanding.',
            false_description: 'Contains a clear factual error, reversed law, or misconception.',
          },
        },
        uses_own_reasoning: {
          type: 'noul',
          instructions: 'Does `student_explanation` explain WHY or HOW the concept works rather than only stating a bare label or formula?',
          criteria: {
            true_description: 'Explains cause-and-effect, mechanism, or reasoning.',
            false_description: 'Only repeats a title, keyword, or bare equation without explanation.',
          },
        },
        recommended_next_step: {
          type: 'choice',
          instructions: 'Based on `student_explanation`, what should the student do next?',
          criteria: {
            advance_challenge: 'Ready for challenging numericals, mock test, or enrichment.',
            practice_quiz: 'Understands basics well; reinforce with targeted quiz questions.',
            try_virtual_lab: 'Has partial understanding or a misconception; test interactively in a virtual lab.',
            review_notes: 'Needs to re-read foundational concept notes and worked examples first.',
          },
        },
      },
    });

    if (!result.answers) {
      res.status(400).json({ error: 'Decision engine returned no answers for this explanation.' });
      return;
    }

    res.json({
      mode: 'teach_back',
      model: 'gemini-decision-1',
      answers: result.answers,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 3. Autonomous Deep Research Agent via Interactions API (deep-research-preview-04-2026)
function extractInteractionPayload(interaction: Record<string, unknown>) {
  const steps = Array.isArray(interaction.steps) ? (interaction.steps as Array<Record<string, unknown>>) : [];
  let fullReport = '';
  const thoughts: string[] = [];
  const actions: Array<{ type: string; detail: string }> = [];
  const images: Array<{ mimeType: string; data: string }> = [];

  for (const step of steps) {
    const stepType = String(step.type || '');
    if (stepType === 'model_output' && Array.isArray(step.content)) {
      for (const item of step.content as Array<Record<string, unknown>>) {
        if (item.type === 'text' && typeof item.text === 'string') {
          fullReport += item.text;
        } else if (item.type === 'image' && typeof item.data === 'string') {
          images.push({
            mimeType: typeof item.mime_type === 'string' ? item.mime_type : 'image/png',
            data: item.data,
          });
        }
      }
    } else if (stepType === 'thought') {
      if (Array.isArray(step.summary)) {
        const text = (step.summary as Array<Record<string, unknown>>)
          .map((c) => (typeof c.text === 'string' ? c.text : ''))
          .join('')
          .trim();
        if (text) thoughts.push(text);
      }
    } else if (stepType === 'google_search_call') {
      const args = step.arguments as Record<string, unknown> | undefined;
      const queries = Array.isArray(args?.queries) ? args.queries.join(', ') : JSON.stringify(args ?? {});
      actions.push({ type: 'Search', detail: String(queries).slice(0, 180) });
    } else if (stepType === 'url_context_call') {
      const args = step.arguments as Record<string, unknown> | undefined;
      const urls = Array.isArray(args?.urls) ? args.urls.join(', ') : JSON.stringify(args ?? {});
      actions.push({ type: 'Read Source', detail: String(urls).slice(0, 180) });
    } else if (stepType === 'code_execution_call') {
      actions.push({ type: 'Analysis Script', detail: 'Executed data/calculation script' });
    }
  }

  return {
    id: interaction.id,
    status: interaction.status,
    error: interaction.error ?? null,
    report: fullReport,
    thoughts,
    actions,
    images,
    stepCount: steps.length,
  };
}

app.post('/api/research/start', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Deep Research requires a billing-enabled API key in Settings > Secrets.',
      });
      return;
    }

    const { topic, collaborativePlanning } = req.body ?? {};
    if (typeof topic !== 'string' || topic.trim().length < 5) {
      res.status(400).json({ error: 'Please enter a research question or topic (at least 5 characters).' });
      return;
    }

    const formattedPrompt = `Research the following educational topic thoroughly for a curious ICSE Class 9-10 student and educator:\n\n"${topic.trim()}"\n\nStructure the findings clearly with:\n1. Executive Summary\n2. Core Scientific / Conceptual Explanation\n3. Real-World Applications & Data\n4. Verified Sources & Citations`;

    const interaction = await ai.interactions.create({
      agent: 'deep-research-preview-04-2026',
      input: formattedPrompt,
      agent_config: {
        type: 'deep-research',
        thinking_summaries: 'auto',
        collaborative_planning: Boolean(collaborativePlanning),
        visualization: 'auto',
      },
      background: true,
    });

    res.json({
      interactionId: interaction.id,
      status: interaction.status,
      collaborativePlanning: Boolean(collaborativePlanning),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

app.post('/api/research/continue', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const { previousInteractionId, feedback, approve } = req.body ?? {};
    if (typeof previousInteractionId !== 'string' || !previousInteractionId) {
      res.status(400).json({ error: 'Missing previousInteractionId.' });
      return;
    }

    const interaction = await ai.interactions.create({
      agent: 'deep-research-preview-04-2026',
      input: approve
        ? 'Plan approved. Execute the full research report with citations.'
        : String(feedback || 'Refine the research plan to focus on ICSE curriculum applications.'),
      previous_interaction_id: previousInteractionId,
      agent_config: {
        type: 'deep-research',
        thinking_summaries: 'auto',
        collaborative_planning: !approve,
        visualization: 'auto',
      },
      background: true,
    });

    res.json({
      interactionId: interaction.id,
      status: interaction.status,
      collaborativePlanning: !approve,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

app.get('/api/research/:id', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const interaction = await ai.interactions.get(req.params.id);
    res.json(extractInteractionPayload(interaction as unknown as Record<string, unknown>));
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 4. Streaming Multi-Turn ICSE Doubt-Clearing Chatbot (gemini-4-hydrogen)
app.post('/api/chat/doubt', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to use the ConceptVerse Gemini Tutor.',
      });
      return;
    }

    const { messages, mode, activeContextLabel } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please send at least one question to the tutor.' });
      return;
    }

    const sanitizedContents = messages
      .slice(-16)
      .filter(
        (m: unknown): m is { role: string; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as { text?: unknown }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0
      )
      .map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text.trim().slice(0, 3000) }],
      }));

    if (sanitizedContents.length === 0) {
      res.status(400).json({ error: 'Question text cannot be empty.' });
      return;
    }

    const modeDirectives: Record<string, string> = {
      clear:
        'Give a crystal-clear conceptual explanation first, followed by the exact formula/rule, a short concrete example, and one key exam takeaway.',
      exam_steps:
        'Format the answer in ICSE Board Exam marking-scheme style: Given -> Formula -> Substitution with SI units -> Final Answer (boxed/bold) -> Common Mistake to Avoid.',
      socratic:
        'Guide the student step-by-step like a friendly master teacher: give the core clue, walk through Step 1 clearly, and end with one quick check-for-understanding question.',
      quick_summary:
        'Keep the answer ultra-crisp and revision-ready: 3 to 5 high-yield bullet points plus the essential formula or balanced equation.',
    };

    const chosenDirective =
      modeDirectives[typeof mode === 'string' ? mode : 'clear'] || modeDirectives.clear;
    const contextNote =
      typeof activeContextLabel === 'string' && activeContextLabel.trim()
        ? `The student is currently viewing: ${activeContextLabel.trim().slice(0, 120)}.`
        : 'The student is browsing ConceptVerse (ICSE Classes 9 & 10).';

    const systemInstruction = [
      'You are the ConceptVerse AI Doubt-Clearing Tutor built for ICSE Class 9 and Class 10 students (Mathematics, Physics, Chemistry, Biology, English, and Robotics/Python/AI).',
      contextNote,
      chosenDirective,
      'Accuracy rules:',
      '- Be 100% scientifically and mathematically accurate. Double-check all arithmetic, units, signs, and balanced chemical equations.',
      '- For Optics, strictly follow the ICSE New Cartesian Sign Convention (u negative for real objects, concave mirror/lens f negative, convex f positive).',
      '- Use clean plain-text Unicode math symbols (×, ÷, ², ³, √, θ, Δ, →, ≈) instead of raw LaTeX delimiters like $$ or \\frac so the student can read formulas effortlessly.',
      '- Keep formatting clean with short paragraphs, **bold key terms**, and numbered steps or bullets.',
      '- Stay encouraging, clear, and age-appropriate.',
    ].join('\n');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const stream = await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: sanitizedContents,
      config: {
        systemInstruction,
      },
    });

    for await (const chunk of stream) {
      const piece = chunk.text;
      if (piece) {
        res.write(`data: ${JSON.stringify({ text: piece })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const formatted = formatApiError(err);
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: formatted.message, code: formatted.code })}\n\n`);
      res.end();
    } else {
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  }
});

// 5. AI Smart Search Companion (gemini-4-hydrogen, structured JSON)
app.post('/api/smart-search', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to use AI Smart Search.',
      });
      return;
    }

    const { query: rawQuery, availableLabs, availableSubjects } = req.body ?? {};
    const searchQuery = typeof rawQuery === 'string' ? rawQuery.trim().slice(0, 300) : '';
    if (!searchQuery) {
      res.status(400).json({ error: 'Search query cannot be empty.' });
      return;
    }

    const labsList = Array.isArray(availableLabs)
      ? availableLabs.slice(0, 35).map((l) => String(l)).join(', ')
      : '';
    const subjectsList = Array.isArray(availableSubjects)
      ? availableSubjects.slice(0, 10).map((s) => String(s)).join(', ')
      : 'mathematics, physics, chemistry, biology, english_language, english_literature, robotics_ai';

    const prompt = [
      `An ICSE Class 9-10 student searched ConceptVerse for: "${searchQuery}"`,
      `Available subject IDs: ${subjectsList}`,
      `Available virtual lab IDs (id:title): ${labsList}`,
      'Provide a crisp, accurate instant answer using clean Unicode symbols (no raw LaTeX), the single most relevant formula or rule (or empty string if non-mathematical), the best matching subjectId from the list, the best matching labId from the list (or empty string if none closely matches), one practical ICSE exam tip, and 3 short follow-up questions the student can ask the Gemini Tutor.',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            directAnswer: { type: Type.STRING },
            keyFormula: { type: Type.STRING },
            recommendedSubjectId: { type: Type.STRING },
            recommendedLabId: { type: Type.STRING },
            studyTip: { type: Type.STRING },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'directAnswer',
            'keyFormula',
            'recommendedSubjectId',
            'recommendedLabId',
            'studyTip',
            'followUpQuestions',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 6. Personalized Student Self-Analysis & 5-Day Study Plan (gemini-4-hydrogen, structured JSON)
app.post('/api/self-analysis', async (req, res) => {
  try {
    const ai = getStandardAi();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets to generate an AI Self-Analysis.',
      });
      return;
    }

    const payload = req.body ?? {};
    const classLevel = typeof payload.classLevel === 'string' ? payload.classLevel.slice(0, 40) : 'Class 9 ICSE';
    const readinessScore = Number(payload.readinessScore ?? 0);
    const completedChapters = Number(payload.completedChapters ?? 0);
    const totalChapters = Number(payload.totalChapters ?? 21);
    const visitedLabs = Number(payload.visitedLabs ?? 0);
    const masteredFlashcards = Number(payload.masteredFlashcards ?? 0);
    const streakDays = Number(payload.streakDays ?? 1);
    const learningMinutes = Number(payload.learningMinutes ?? 0);
    const subjectBreakdown = Array.isArray(payload.subjectBreakdown) ? payload.subjectBreakdown.slice(0, 8) : [];
    const recentQuizScores = Array.isArray(payload.recentQuizScores) ? payload.recentQuizScores.slice(0, 8) : [];
    const mistakeTopics = Array.isArray(payload.mistakeTopics) ? payload.mistakeTopics.slice(0, 10) : [];

    const prompt = [
      `You are an elite ICSE academic mentor analyzing a ${classLevel} student's real learning telemetry on ConceptVerse.`,
      `Student snapshot:`,
      `- Overall Exam Readiness Index: ${readinessScore}%`,
      `- Completed Syllabus Chapters: ${completedChapters} / ${totalChapters}`,
      `- Virtual Labs Explored: ${visitedLabs} / 31`,
      `- 3D Flashcards Mastered: ${masteredFlashcards} / 18`,
      `- Current Streak: ${streakDays} days | Study Time Logged: ${learningMinutes} mins`,
      `- Subject Mastery Breakdown: ${JSON.stringify(subjectBreakdown)}`,
      `- Recent Quiz Scores: ${JSON.stringify(recentQuizScores)}`,
      `- Active Mistake Topics: ${JSON.stringify(mistakeTopics)}`,
      'Generate a deeply insightful, honest, encouraging self-analysis tailored specifically to these numbers.',
      'Valid subjectId values for fiveDayPlan items: mathematics, physics, chemistry, biology, english_language, english_literature, robotics_ai.',
      'Keep every bullet specific, concrete, and immediately actionable for an ICSE student.',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            readinessHeadline: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            priorityGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            mistakeInsight: { type: Type.STRING },
            fiveDayPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  title: { type: Type.STRING },
                  subjectId: { type: Type.STRING },
                  action: { type: Type.STRING },
                  minutes: { type: Type.NUMBER },
                },
                required: ['day', 'title', 'subjectId', 'action', 'minutes'],
              },
            },
            motivationalTip: { type: Type.STRING },
          },
          required: [
            'readinessHeadline',
            'strengths',
            'priorityGaps',
            'mistakeInsight',
            'fiveDayPlan',
            'motivationalTip',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ConceptVerse server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
