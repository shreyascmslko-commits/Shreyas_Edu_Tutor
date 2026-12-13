import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  MessageSquareText,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SubjectId } from '../types/conceptverse';

export type TutorMode = 'clear' | 'exam_steps' | 'socratic' | 'quick_summary';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  savedToNotes?: boolean;
}

interface GeminiDoubtChatbotProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  activeContextLabel: string;
  activeSubjectId: SubjectId;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  onSaveToNotes: (title: string, subjectId: SubjectId, content: string) => void;
}

const MODE_OPTIONS: Array<{ id: TutorMode; label: string }> = [
  { id: 'clear', label: 'Clear Concept' },
  { id: 'exam_steps', label: 'Exam Steps' },
  { id: 'socratic', label: 'Guided Hint' },
  { id: 'quick_summary', label: 'Quick Summary' },
];

const STARTER_DOUBTS: Record<SubjectId, string[]> = {
  physics: [
    'An object is placed 30 cm in front of a concave mirror of focal length 15 cm. Find the image position using ICSE sign convention.',
    'Why does light bend towards the normal when entering glass from air?',
    'Explain the difference between heat capacity and specific heat capacity with SI units.',
  ],
  chemistry: [
    'Balance Fe + H₂O → Fe₃O₄ + H₂ step by step and explain why it balances.',
    'Explain what happens at the cathode and anode during electrolysis of acidified water.',
    'How do Boyle’s Law and Charles’s Law combine into the Gas Equation?',
  ],
  mathematics: [
    'Solve 2x² − 7x + 3 = 0 using the quadratic formula and check the discriminant.',
    'How do I find the midpoint and distance between A(−2, 5) and B(4, −3)?',
    'Explain sin²θ + cos²θ = 1 with a right-triangle proof.',
  ],
  biology: [
    'Compare photosynthesis and cellular respiration in a clear ICSE exam table.',
    'What are the key differences between plant cells and animal cells?',
    'How does the human skin help regulate body temperature?',
  ],
  english_language: [
    'How do I transform a sentence with "Too...to" into "So...that" without changing meaning?',
    'Give me 5 common ICSE preposition traps and how to avoid them.',
    'How should I structure a crisp ICSE argumentative essay?',
  ],
  english_literature: [
    'How do I write a strong character sketch answer in ICSE English Literature?',
    'Explain dramatic irony with a clear classroom example.',
    'How should I quote lines effectively in a 4-mark literature answer?',
  ],
  robotics_ai: [
    'Write a clean Python function to check if a number is prime and trace it step by step.',
    'Explain the difference between AND, OR, NAND, and XOR logic gates with truth tables.',
    'How does an Arduino ultrasonic sensor (HC-SR04) calculate distance in cm?',
  ],
};

/**
 * Safely renders formatted tutor markdown (headings, bold, inline code, bullets, numbered lines)
 * using React elements only (no raw HTML injection).
 */
function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 font-mono text-[12px] text-sky-700 dark:text-sky-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedTutorResponse({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
          const headingText = line.replace(/^#{1,3}\s+/, '');
          return (
            <p key={idx} className="font-display font-semibold text-sm text-slate-950 dark:text-white pt-1.5">
              {renderInlineTokens(headingText)}
            </p>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-sky-500 mt-1 text-xs shrink-0">•</span>
              <span>{renderInlineTokens(line.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }

        const numMatch = line.match(/^(\d+\.)\s+(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5 shrink-0">
                {numMatch[1]}
              </span>
              <span>{renderInlineTokens(numMatch[2])}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineTokens(line)}</p>;
      })}
    </div>
  );
}

export function GeminiDoubtChatbot({
  open,
  onOpenChange,
  activeContextLabel,
  activeSubjectId,
  pendingPrompt,
  onClearPendingPrompt,
  onSaveToNotes,
}: GeminiDoubtChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<TutorMode>('clear');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [open]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isStreaming) return;

      setErrorMsg(null);
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      const assistantId = `m-${Date.now() + 1}`;
      const nextHistory = [...messages, userMsg];

      setMessages([...nextHistory, { id: assistantId, role: 'model', text: '' }]);
      setInput('');
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/chat/doubt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
            mode,
            activeContextLabel,
          }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({ error: 'Unable to reach ConceptVerse Gemini Tutor.' }));
          throw new Error(errBody.error || `Request failed (${res.status})`);
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error('Streaming response is unavailable in this browser.');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const line = evt.trim();
            if (!line.startsWith('data:')) continue;
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            const parsed = JSON.parse(payloadStr) as { text?: string; done?: boolean; error?: string };
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulated += parsed.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
              );
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error('The tutor returned an empty response. Please try rephrasing your doubt.');
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Unable to get a response right now.';
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.text.trim())));
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [activeContextLabel, isStreaming, messages, mode]
  );

  // Trigger automatically when another view (Smart Search / Self-Analysis) hands off a prompt
  useEffect(() => {
    if (open && pendingPrompt && !isStreaming) {
      const promptToRun = pendingPrompt;
      onClearPendingPrompt();
      void sendMessage(promptToRun);
    }
  }, [open, pendingPrompt, isStreaming, onClearPendingPrompt, sendMessage]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSaveNote = (msgId: string, answerText: string, index: number) => {
    const prevUser = [...messages.slice(0, index)].reverse().find((m) => m.role === 'user');
    const title = prevUser
      ? `Tutor: ${prevUser.text.slice(0, 64)}`
      : `Gemini Tutor Note (${activeContextLabel})`;
    onSaveToNotes(title, activeSubjectId, answerText.slice(0, 1800));
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, savedToNotes: true } : m)));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setMessages([]);
    setErrorMsg(null);
    setIsStreaming(false);
  };

  const starters = STARTER_DOUBTS[activeSubjectId] || STARTER_DOUBTS.physics;

  return (
    <>
      {/* Sleek Floating Launcher Button (never auto-pops on arrival) */}
      {!open && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onOpenChange(true)}
          aria-label="Open ConceptVerse Gemini Doubt Tutor"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-600 text-white shadow-lg shadow-sky-900/25 border border-sky-400/40 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold tracking-tight">Ask Gemini Tutor</span>
        </motion.button>
      )}

      {/* Slide-over / Floating Doubt-Clearing Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:w-[440px] md:w-[470px] h-[min(82vh,680px)] rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0B1120] shadow-2xl flex flex-col overflow-hidden"
            role="dialog"
            aria-label="ConceptVerse Gemini Doubt Tutor"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0E1629] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold text-slate-950 dark:text-white truncate">
                    ConceptVerse Gemini Tutor
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Context: {activeContextLabel}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close tutor"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Teaching Mode Selector */}
            <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] flex items-center gap-1.5 overflow-x-auto">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    mode === opt.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-xl border border-sky-500/25 bg-sky-50/60 dark:bg-sky-950/25 space-y-1.5">
                    <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                      <MessageSquareText className="w-3.5 h-3.5" />
                      Clear Any ICSE Class 9–10 Doubt Instantly
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Ask numericals, derivations, chemical equations, grammar transformations, or Python logic. Save any explanation straight into your Cloud Study Notes.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Try asking right now
                    </p>
                    {starters.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 bg-slate-50/70 dark:bg-[#0F172A] text-xs text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                        msg.role === 'user'
                          ? 'bg-sky-600 text-white text-sm leading-relaxed'
                          : 'bg-slate-50 dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 w-full'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      ) : msg.text ? (
                        <>
                          <FormattedTutorResponse text={msg.text} />
                          {!isStreaming || idx < messages.length - 1 ? (
                            <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => void handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Copy
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={msg.savedToNotes}
                                onClick={() => handleSaveNote(msg.id, msg.text, idx)}
                                className={`inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer ${
                                  msg.savedToNotes
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-sky-600 dark:text-sky-400 hover:underline'
                                }`}
                              >
                                {msg.savedToNotes ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Saved to Notes
                                  </>
                                ) : (
                                  <>
                                    <BookmarkPlus className="w-3.5 h-3.5" /> Save to My Notes
                                  </>
                                )}
                              </button>
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <p className="text-xs text-slate-400">Thinking through your ICSE doubt...</p>
                      )}
                    </div>
                  </div>
                ))
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1629]"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage(input);
                    }
                  }}
                  placeholder="Type your doubt (e.g., Derive v² = u² + 2as)..."
                  className="flex-1 resize-none px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  aria-label="Send doubt"
                  className="p-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Press Enter to send · Shift+Enter for new line</span>
                <span>ICSE Precision Mode</span>
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
