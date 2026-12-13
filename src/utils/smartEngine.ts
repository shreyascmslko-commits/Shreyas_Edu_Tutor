import { StudentProgressState, SubjectData, SubjectId } from '../types/conceptverse';

export interface QuickMathResult {
  expression: string;
  value: number;
  formatted: string;
}

/**
 * Safe recursive-descent math expression evaluator (no eval / Function).
 * Supports +, -, *, /, ^, parentheses, pi, e, and sin/cos/tan (in degrees), sqrt, abs, log, ln.
 */
export function evaluateQuickMath(rawInput: string): QuickMathResult | null {
  const cleaned = rawInput.trim().replace(/^=\s*/, '');
  if (!cleaned || cleaned.length > 100) return null;

  // Require at least one digit and either an operator, parentheses, or math function
  const looksLikeMath =
    /\d/.test(cleaned) &&
    (/[+\-*/^()]/.test(cleaned) || /\b(sin|cos|tan|sqrt|abs|log|ln)\s*\(/i.test(cleaned));
  if (!looksLikeMath) return null;

  // Reject any characters outside safe math alphabet
  if (/[^0-9a-zA-Z+\-*/^().\s×÷]/.test(cleaned)) return null;

  const normalized = cleaned.replace(/×/g, '*').replace(/÷/g, '/');

  type Token =
    | { type: 'num'; value: number }
    | { type: 'ident'; value: string }
    | { type: 'op'; value: string }
    | { type: 'lparen' }
    | { type: 'rparen' };

  const tokens: Token[] = [];
  let i = 0;
  while (i < normalized.length) {
    const ch = normalized[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < normalized.length && /[0-9.]/.test(normalized[i])) {
        if (normalized[i] === '.') dotCount++;
        if (dotCount > 1) return null;
        numStr += normalized[i++];
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) return null;
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < normalized.length && /[a-zA-Z]/.test(normalized[i])) {
        ident += normalized[i++].toLowerCase();
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    return null;
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
      const op = (consume() as { value: string }).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '*' || (peek() as { value: string }).value === '/')) {
      const op = (consume() as { value: string }).value;
      const right = parsePower();
      if (op === '/' && right === 0) return Number.NaN;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '-') {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) return Number.NaN;

    if (tok.type === 'num') {
      consume();
      return tok.value;
    }

    if (tok.type === 'ident') {
      consume();
      if (tok.value === 'pi') return Math.PI;
      if (tok.value === 'e') return Math.E;

      if (peek()?.type === 'lparen') {
        consume();
        const arg = parseExpression();
        if (peek()?.type !== 'rparen') return Number.NaN;
        consume();
        switch (tok.value) {
          case 'sin':
            return Math.sin((arg * Math.PI) / 180);
          case 'cos':
            return Math.cos((arg * Math.PI) / 180);
          case 'tan':
            return Math.tan((arg * Math.PI) / 180);
          case 'sqrt':
            return arg < 0 ? Number.NaN : Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'log':
            return arg <= 0 ? Number.NaN : Math.log10(arg);
          case 'ln':
            return arg <= 0 ? Number.NaN : Math.log(arg);
          default:
            return Number.NaN;
        }
      }
      return Number.NaN;
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') return Number.NaN;
      consume();
      return val;
    }

    return Number.NaN;
  }

  const value = parseExpression();
  if (pos !== tokens.length || !Number.isFinite(value)) return null;

  // Snap near-zero trig floating noise (e.g. cos(90))
  const cleanVal = Math.abs(value) < 1e-12 ? 0 : value;
  const formatted = Number.isInteger(cleanVal)
    ? String(cleanVal)
    : Number(cleanVal.toFixed(6)).toString();

  return {
    expression: cleaned,
    value: cleanVal,
    formatted,
  };
}

/**
 * Multi-token + subsequence fuzzy match scorer for Smart Search.
 * Returns 0 when query does not match, higher numbers for better matches.
 */
export function scoreFuzzyMatch(rawQuery: string, fields: string[]): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  const tokens = q.split(/\s+/).filter(Boolean);
  const haystack = fields.join(' ').toLowerCase();
  const primary = (fields[0] || '').toLowerCase();

  if (primary === q) return 120;
  if (primary.startsWith(q)) return 95;
  if (primary.includes(q)) return 80;
  if (haystack.includes(q)) return 60;

  // All tokens present anywhere in haystack
  let tokenScore = 0;
  let allFound = true;
  for (const t of tokens) {
    if (primary.includes(t)) {
      tokenScore += 28;
    } else if (haystack.includes(t)) {
      tokenScore += 16;
    } else {
      allFound = false;
      break;
    }
  }
  if (allFound && tokens.length > 0) return tokenScore;

  // Subsequence fuzzy check on primary title for typos / abbreviations (e.g. "snl" -> "Snell")
  if (q.length >= 3 && q.length <= 14) {
    let qi = 0;
    for (let hi = 0; hi < primary.length && qi < q.length; hi++) {
      if (primary[hi] === q[qi]) qi++;
    }
    if (qi === q.length) return 22;
  }

  return 0;
}

export interface SubjectDiagnostic {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  accentHex: string;
  chaptersDone: number;
  chaptersTotal: number;
  chapterPct: number;
  mistakesCount: number;
  quizAvgPct: number | null;
  compositeScore: number;
}

export interface MistakeCluster {
  topic: string;
  subjectId: SubjectId;
  count: number;
  samplePrompt: string;
  sampleExplanation: string;
}

export interface SelfAnalysisReport {
  readinessScore: number;
  readinessTier: 'Emerging Explorer' | 'Steady Builder' | 'Exam Confident' | 'Board Distinction Ready';
  chapterPct: number;
  labPct: number;
  flashcardPct: number;
  quizAccuracyPct: number;
  totalQuizQuestions: number;
  totalQuizCorrect: number;
  subjectMetrics: SubjectDiagnostic[];
  strongestSubject: SubjectDiagnostic;
  weakestSubject: SubjectDiagnostic;
  mistakeClusters: MistakeCluster[];
  nextBestAction: {
    title: string;
    detail: string;
    actionType: 'subject' | 'practice' | 'labs';
    targetSubjectId: SubjectId;
  };
}

/**
 * Deterministic ICSE Student Self-Analysis calculator.
 * Transparent weighted formula:
 * 35% Syllabus Mastery + 25% Virtual Lab Exploration + 20% Quiz Accuracy + 20% Flashcard Mastery.
 */
export function computeSelfAnalysis(
  progress: StudentProgressState,
  subjects: SubjectData[],
  totalLabs: number = 31,
  totalFlashcards: number = 18
): SelfAnalysisReport {
  const totalChapters = subjects.reduce((acc, s) => acc + s.chapters.length, 0) || 1;
  const chapterPct = Math.min(100, Math.round((progress.completedChapterIds.length / totalChapters) * 100));
  const labPct = Math.min(100, Math.round((progress.visitedLabIds.length / Math.max(1, totalLabs)) * 100));
  const flashcardPct = Math.min(100, Math.round((progress.masteredFlashcardIds.length / Math.max(1, totalFlashcards)) * 100));

  const totalQuizCorrect = progress.quizScores.reduce((acc, q) => acc + Math.max(0, q.score), 0);
  const totalQuizQuestions = progress.quizScores.reduce((acc, q) => acc + Math.max(0, q.total), 0);
  const quizAccuracyPct =
    totalQuizQuestions > 0 ? Math.min(100, Math.round((totalQuizCorrect / totalQuizQuestions) * 100)) : 0;

  const readinessScore = Math.min(
    100,
    Math.round(chapterPct * 0.35 + labPct * 0.25 + quizAccuracyPct * 0.2 + flashcardPct * 0.2)
  );

  const readinessTier: SelfAnalysisReport['readinessTier'] =
    readinessScore >= 80
      ? 'Board Distinction Ready'
      : readinessScore >= 55
        ? 'Exam Confident'
        : readinessScore >= 30
          ? 'Steady Builder'
          : 'Emerging Explorer';

  const subjectMetrics: SubjectDiagnostic[] = subjects.map((subject) => {
    const chaptersDone = subject.chapters.filter((c) => progress.completedChapterIds.includes(c.id)).length;
    const chaptersTotal = Math.max(1, subject.chapters.length);
    const subjChapterPct = Math.round((chaptersDone / chaptersTotal) * 100);

    const subjMistakes = progress.mistakes.filter((m) => m.subjectId === subject.id).length;
    const matchingQuizzes = progress.quizScores.filter((q) => {
      const qSub = q.subject.toLowerCase();
      return (
        qSub.includes(subject.shortName.toLowerCase()) ||
        qSub.includes(subject.name.toLowerCase()) ||
        (subject.id === 'robotics_ai' && (qSub.includes('robot') || qSub.includes('python') || qSub.includes('ai')))
      );
    });

    const qCorrect = matchingQuizzes.reduce((s, q) => s + q.score, 0);
    const qTotal = matchingQuizzes.reduce((s, q) => s + q.total, 0);
    const quizAvgPct = qTotal > 0 ? Math.round((qCorrect / qTotal) * 100) : null;

    const baseScore = quizAvgPct !== null ? Math.round(subjChapterPct * 0.6 + quizAvgPct * 0.4) : subjChapterPct;
    const compositeScore = Math.max(0, Math.min(100, baseScore - subjMistakes * 5));

    return {
      subjectId: subject.id,
      name: subject.name,
      shortName: subject.shortName,
      accentHex: subject.accentHex,
      chaptersDone,
      chaptersTotal,
      chapterPct: subjChapterPct,
      mistakesCount: subjMistakes,
      quizAvgPct,
      compositeScore,
    };
  });

  const sortedDesc = [...subjectMetrics].sort((a, b) => b.compositeScore - a.compositeScore);
  const strongestSubject = sortedDesc[0];
  const weakestSubject = sortedDesc[sortedDesc.length - 1];

  const clusterMap = new Map<string, MistakeCluster>();
  for (const m of progress.mistakes) {
    const key = `${m.subjectId}::${m.topic}`;
    const existing = clusterMap.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      clusterMap.set(key, {
        topic: m.topic,
        subjectId: m.subjectId,
        count: 1,
        samplePrompt: m.prompt,
        sampleExplanation: m.explanation,
      });
    }
  }
  const mistakeClusters = Array.from(clusterMap.values()).sort((a, b) => b.count - a.count);

  let nextBestAction: SelfAnalysisReport['nextBestAction'];
  if (mistakeClusters.length > 0) {
    const topMistake = mistakeClusters[0];
    nextBestAction = {
      title: `Clear your ${topMistake.topic} blind spot`,
      detail: `You have ${topMistake.count} active mistake${topMistake.count > 1 ? 's' : ''} in ${topMistake.topic}. Retrying this topic boosts quiz accuracy immediately.`,
      actionType: 'practice',
      targetSubjectId: topMistake.subjectId,
    };
  } else if (labPct < 30) {
    nextBestAction = {
      title: 'Experiment inside a Virtual Laboratory',
      detail: `You have explored ${progress.visitedLabIds.length} of ${totalLabs} labs. Visual experimentation raises conceptual retention fastest.`,
      actionType: 'labs',
      targetSubjectId: weakestSubject.subjectId,
    };
  } else {
    nextBestAction = {
      title: `Strengthen ${weakestSubject.name}`,
      detail: `${weakestSubject.name} is currently at ${weakestSubject.chapterPct}% chapter completion. Complete 1 module to balance your ICSE readiness.`,
      actionType: 'subject',
      targetSubjectId: weakestSubject.subjectId,
    };
  }

  return {
    readinessScore,
    readinessTier,
    chapterPct,
    labPct,
    flashcardPct,
    quizAccuracyPct,
    totalQuizQuestions,
    totalQuizCorrect,
    subjectMetrics,
    strongestSubject,
    weakestSubject,
    mistakeClusters,
    nextBestAction,
  };
}
