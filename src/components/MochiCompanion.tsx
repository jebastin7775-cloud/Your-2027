import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import {
  ALL_DAILY_COMPLETE_MESSAGES,
  HABIT_COMPLETION_MESSAGES,
  QUICK_PROMPTS,
  askMochiCompanion,
  getContextualGreeting,
  pickVariedMessage,
} from '../services/companionAi';
import type { CompanionEvent, CompanionStats } from '../types';
import { getTodayKey, parseDateKey } from '../utils/dates';
import {
  calculateCurrentStreak,
  calculateDailyProgress,
  calculateGrowthTreeProgress,
  calculateMonthlyStats,
  calculateWeeklyProgress,
} from '../utils/progress';

export type MochiExpression =
  | 'happy'
  | 'excited'
  | 'celebrating'
  | 'supportive';

interface MochiMascotProps {
  expression: MochiExpression;
  size?: number;
}

/**
 * Cute 3D-style pastel bunny-bot mascot ("Mochi") inspired by the reference design:
 * bunny ears, glowing headphones, dark visor face, lavender collar, and pink star.
 */
export const MochiMascot: React.FC<MochiMascotProps> = ({
  expression,
  size = 70,
}) => {
  const uid = useId().replace(/:/g, '');
  const shellGrad = `mochi-shell-${uid}`;
  const visorGrad = `mochi-visor-${uid}`;
  const phoneGrad = `mochi-phone-${uid}`;
  const starGrad = `mochi-star-${uid}`;

  const animClass =
    expression === 'celebrating'
      ? 'mochi-celebrate'
      : expression === 'excited'
        ? 'mochi-bounce'
        : 'mochi-float';

  return (
    <div className={`relative inline-flex items-center justify-center ${animClass}`}>
      {expression === 'celebrating' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 inset-x-0 flex justify-between px-1 text-[#d4969e] text-xs"
        >
          <span className="animate-petal-burst">♡</span>
          <span className="animate-petal-burst">✨</span>
        </div>
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_10px_16px_rgba(148,120,170,0.28)] select-none"
      >
        <defs>
          <radialGradient id={shellGrad} cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#f5effb" />
            <stop offset="100%" stopColor="#dcd0ee" />
          </radialGradient>
          <linearGradient id={visorGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2a1f2d" />
            <stop offset="100%" stopColor="#161019" />
          </linearGradient>
          <linearGradient id={phoneGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d7c9f2" />
            <stop offset="100%" stopColor="#9b89c9" />
          </linearGradient>
          <radialGradient id={starGrad} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffdbe6" />
            <stop offset="60%" stopColor="#f6b3c6" />
            <stop offset="100%" stopColor="#e48ea7" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="50" cy="92" rx="26" ry="4.5" fill="#7c6380" opacity="0.2" />

        {/* Fluffy tail */}
        <circle
          cx="73"
          cy="79"
          r="6.5"
          fill={`url(#${shellGrad})`}
          stroke="#c3b1dc"
          strokeWidth="1.2"
        />

        {/* Bunny ears */}
        <ellipse
          cx="38"
          cy="19"
          rx="8"
          ry="16"
          transform="rotate(-12 38 19)"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.3"
        />
        <ellipse
          cx="38.5"
          cy="20"
          rx="4.2"
          ry="10.5"
          transform="rotate(-12 38.5 20)"
          fill="#fac7d4"
        />
        <ellipse
          cx="62"
          cy="19"
          rx="8"
          ry="16"
          transform="rotate(12 62 19)"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.3"
        />
        <ellipse
          cx="61.5"
          cy="20"
          rx="4.2"
          ry="10.5"
          transform="rotate(12 61.5 20)"
          fill="#fac7d4"
        />

        {/* Headphones */}
        <rect
          x="17"
          y="37"
          width="9"
          height="19"
          rx="4.5"
          fill={`url(#${phoneGrad})`}
          stroke="#8a76b8"
          strokeWidth="1.2"
        />
        <ellipse cx="20.5" cy="46.5" rx="2" ry="6" fill="#d9f0ff" opacity="0.9" />
        <rect
          x="74"
          y="37"
          width="9"
          height="19"
          rx="4.5"
          fill={`url(#${phoneGrad})`}
          stroke="#8a76b8"
          strokeWidth="1.2"
        />
        <ellipse cx="79.5" cy="46.5" rx="2" ry="6" fill="#d9f0ff" opacity="0.9" />

        {/* Rounded bunny-bot head */}
        <rect
          x="22"
          y="29"
          width="56"
          height="36"
          rx="18"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.4"
        />

        {/* Dark glossy visor face */}
        <rect
          x="27"
          y="34"
          width="46"
          height="26"
          rx="12"
          fill={`url(#${visorGrad})`}
        />

        {/* Visor blush marks */}
        <path
          d="M32 51L33.5 48.5M35 51.5L36.5 49"
          stroke="#f497b2"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M64 49L65.5 51.5M67 48.5L68.5 51"
          stroke="#f497b2"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Glowing expressions */}
        {expression === 'celebrating' ? (
          <>
            <path
              d="M34 45C36 41 40 41 42 45"
              stroke="#e6f4ff"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M58 45C60 41 64 41 66 45"
              stroke="#e6f4ff"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M46 48C46.8 53.5 53.2 53.5 54 48Z"
              fill="#f8a5bd"
            />
          </>
        ) : expression === 'excited' ? (
          <>
            <path
              d="M34 45.5C36 42 40 42 42 45.5"
              stroke="#e6f4ff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M58 45.5C60 42 64 42 66 45.5"
              stroke="#e6f4ff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M46.5 48.5C47.5 52.5 52.5 52.5 53.5 48.5Z"
              fill="#f8a5bd"
            />
          </>
        ) : expression === 'supportive' ? (
          <>
            <circle cx="38" cy="45" r="3.2" fill="#e6f4ff" />
            <circle cx="62" cy="45" r="3.2" fill="#e6f4ff" />
            <path
              d="M46.5 50C48.5 52 51.5 52 53.5 50"
              stroke="#f8a5bd"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M34.5 45.5C36.2 42.3 39.8 42.3 41.5 45.5"
              stroke="#e6f4ff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M58.5 45.5C60.2 42.3 63.8 42.3 65.5 45.5"
              stroke="#e6f4ff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M46.8 48.5C47.6 52.2 52.4 52.2 53.2 48.5Z"
              fill="#f8a5bd"
            />
          </>
        )}

        {/* Lavender hoodie collar & tiny yellow star */}
        <path
          d="M32 64C38 69 62 69 68 64C68 69 64 72 50 72C36 72 32 69 32 64Z"
          fill="#c4b3e3"
          stroke="#9d89c7"
          strokeWidth="1.1"
        />
        <circle cx="61" cy="67" r="2" fill="#ffe799" />

        {/* Sitting body */}
        <rect
          x="33"
          y="67"
          width="34"
          height="20"
          rx="10"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.2"
        />

        {/* Little feet with pink paw pads */}
        <ellipse
          cx="37"
          cy="86"
          rx="8"
          ry="5.5"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.2"
        />
        <circle cx="37" cy="86.5" r="2.2" fill="#f7b6c7" />
        <circle cx="34" cy="84" r="1" fill="#f7b6c7" />
        <circle cx="37" cy="83.2" r="1" fill="#f7b6c7" />
        <circle cx="40" cy="84" r="1" fill="#f7b6c7" />

        <ellipse
          cx="63"
          cy="86"
          rx="8"
          ry="5.5"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.2"
        />
        <circle cx="63" cy="86.5" r="2.2" fill="#f7b6c7" />
        <circle cx="60" cy="84" r="1" fill="#f7b6c7" />
        <circle cx="63" cy="83.2" r="1" fill="#f7b6c7" />
        <circle cx="66" cy="84" r="1" fill="#f7b6c7" />

        {/* Pastel pink 3D star held by paws */}
        <path
          d="M50 63L53.4 69.8L61 70.9L55.5 76.2L56.8 83.7L50 80.1L43.2 83.7L44.5 76.2L39 70.9L46.6 69.8L50 63Z"
          fill={`url(#${starGrad})`}
          stroke="#d9879f"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M50 67.5L51.8 71.2L55.8 71.8L52.9 74.6L53.6 78.6L50 76.7L46.4 78.6L47.1 74.6L44.2 71.8L48.2 71.2L50 67.5Z"
          stroke="#fff7f9"
          strokeWidth="1"
          strokeLinejoin="round"
          opacity="0.9"
        />

        {/* Little paws */}
        <circle
          cx="40"
          cy="76"
          r="4.5"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.1"
        />
        <circle
          cx="60"
          cy="76"
          r="4.5"
          fill={`url(#${shellGrad})`}
          stroke="#b9a5d6"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
};

interface ChatMessage {
  id: string;
  sender: 'mochi' | 'user';
  text: string;
}

interface MochiCompanionProps {
  latestEvent: CompanionEvent | null;
}

export const MochiCompanion: React.FC<MochiCompanionProps> = ({
  latestEvent,
}) => {
  const { user } = useAuth();
  const { habits, checkIns, settings, updateSettings } = useData();

  const todayKey = getTodayKey();
  const muted = Boolean(settings.companionMuted);

  const [chatOpen, setChatOpen] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [expression, setExpression] = useState<MochiExpression>('happy');
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'mochi',
      text: "Hi! I'm Mochi ♡ Ask me for motivation, a gentle plan for today, or let's celebrate your progress!",
    },
  ]);

  const lastReactedIdRef = useRef<string | null>(null);
  const lastBubbleTextRef = useRef<string | undefined>(undefined);
  const contextualShownRef = useRef(false);
  const dismissTimerRef = useRef<number | null>(null);

  const stats: CompanionStats = useMemo(() => {
    const daily = calculateDailyProgress(habits, checkIns, todayKey);
    const streak = calculateCurrentStreak(habits, checkIns, todayKey);
    const weekly = calculateWeeklyProgress(habits, checkIns, todayKey);
    const weeklyCompleted = weekly.reduce((acc, d) => acc + d.completed, 0);
    const todayDate = parseDateKey(todayKey);
    const monthly = calculateMonthlyStats(
      habits,
      checkIns,
      todayDate.getFullYear(),
      todayDate.getMonth()
    );
    const growth = calculateGrowthTreeProgress(habits, checkIns, todayKey);

    return {
      displayName: user?.displayName || 'Friend',
      dailyCompleted: daily.completed,
      dailyTotal: daily.total,
      dailyPercentage: daily.percentage,
      pendingHabitNames: daily.pendingHabits.map((h) => h.name),
      streak,
      weeklyCompleted,
      monthlyPercentage: monthly.percentage,
      growthStageName: growth.stageName,
      growthPoints: growth.totalPoints,
    };
  }, [habits, checkIns, todayKey, user?.displayName]);

  const showBubble = (text: string, nextExp: MochiExpression) => {
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
    }
    lastBubbleTextRef.current = text;
    setBubbleText(text);
    setExpression(nextExp);

    dismissTimerRef.current = window.setTimeout(() => {
      setBubbleText(null);
      setExpression('happy');
    }, 5500);
  };

  // Trigger reactions from actual successful habit completions (deduplicated)
  useEffect(() => {
    if (!latestEvent || latestEvent.id === lastReactedIdRef.current) return;
    lastReactedIdRef.current = latestEvent.id;

    if (muted) return;

    if (latestEvent.type === 'all_daily_completed') {
      const msg = pickVariedMessage(
        ALL_DAILY_COMPLETE_MESSAGES,
        lastBubbleTextRef.current
      );
      showBubble(msg, 'celebrating');
    } else {
      const msg = pickVariedMessage(
        HABIT_COMPLETION_MESSAGES,
        lastBubbleTextRef.current
      );
      showBubble(msg, 'excited');
    }
  }, [latestEvent, muted]);

  // Contextual greeting once per session when user has meaningful history
  useEffect(() => {
    if (contextualShownRef.current || muted || habits.length === 0) return;

    const dates = Object.keys(checkIns)
      .filter((d) => (checkIns[d]?.completedHabitIds.length ?? 0) > 0)
      .sort();
    let daysSinceLastCheckIn: number | null = null;
    if (dates.length > 0 && !dates.includes(todayKey)) {
      const lastDate = parseDateKey(dates[dates.length - 1]);
      const todayDate = parseDateKey(todayKey);
      daysSinceLastCheckIn = Math.round(
        (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );
    }

    const greeting = getContextualGreeting({
      streak: stats.streak,
      weeklyCompleted: stats.weeklyCompleted,
      monthlyPercentage: stats.monthlyPercentage,
      daysSinceLastCheckIn,
    });

    if (greeting) {
      contextualShownRef.current = true;
      const timer = window.setTimeout(() => {
        if (!lastReactedIdRef.current) {
          showBubble(greeting, 'supportive');
        }
      }, 1200);
      return () => window.clearTimeout(timer);
    }
  }, [
    muted,
    habits.length,
    checkIns,
    todayKey,
    stats.streak,
    stats.weeklyCompleted,
    stats.monthlyPercentage,
  ]);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  const toggleMute = () => {
    const nextMuted = !muted;
    if (nextMuted) {
      setBubbleText(null);
      setExpression('happy');
    }
    void updateSettings({ ...settings, companionMuted: nextMuted });
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);
    setExpression('supportive');

    try {
      const { reply } = await askMochiCompanion(trimmed, stats);
      setMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, sender: 'mochi', text: reply },
      ]);
      setExpression('happy');
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {/* Chat Panel */}
      {chatOpen && (
        <section
          aria-label="Chat with Mochi"
          className="pointer-events-auto haven-glass rounded-[28px] w-[min(370px,calc(100vw-2rem))] overflow-hidden shadow-2xl border border-white/85 animate-page-in"
        >
          <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#c88d94]/20 bg-[#fdf9f4]/70">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#b5727b]" />
              <div>
                <p className="text-sm font-semibold text-[#3d2b2e]">
                  Mochi • AI Companion
                </p>
                <p className="text-[11px] text-[#7c6367]">
                  Your cheerful little cheerleader ♡
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute pop-ups' : 'Mute pop-ups'}
                title={muted ? 'Unmute pop-ups' : 'Mute pop-ups'}
                className="p-1.5 rounded-full hover:bg-white/80 text-[#7c6367] hover:text-[#3d2b2e] cursor-pointer"
              >
                {muted ? (
                  <BellOff className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close Mochi chat"
                className="p-1.5 rounded-full hover:bg-white/80 text-[#7c6367] hover:text-[#3d2b2e] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="haven-scroll max-h-64 overflow-y-auto px-4 py-3.5 space-y-3 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] px-4 py-2.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'rounded-[22px] rounded-br-md bg-[#b5727b] text-white shadow-sm'
                      : 'rounded-[26px] rounded-bl-md bg-gradient-to-br from-[#fffdf9] to-[#fdf4f8] text-[#3d2b2e] border-2 border-[#d9c7ea]/80 shadow-[0_8px_20px_-8px_rgba(165,134,192,0.38),0_0_0_2px_rgba(255,255,255,0.7)]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="rounded-[26px] rounded-bl-md px-4 py-2.5 bg-gradient-to-br from-[#fffdf9] to-[#fdf4f8] text-[#7c6367] border-2 border-[#d9c7ea]/80 shadow-sm">
                  Mochi is thinking... ♡
                </div>
              </div>
            )}
          </div>

          {/* Cloud-style Quick Prompt Tabs */}
          <div className="px-3.5 pb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={thinking}
                onClick={() => void sendMessage(prompt)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-gradient-to-b from-[#ffffff] to-[#f8eff8] hover:to-[#f4e2ee] text-[#3d2b2e] border border-[#d6c2e6] shadow-[0_3px_10px_-3px_rgba(165,134,192,0.35),inset_0_1px_0_#ffffff] cursor-pointer transition-all hover:-translate-y-0.5"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="px-3.5 pb-3.5 pt-1 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Mochi anything..."
              aria-label="Message Mochi"
              className="haven-input flex-1 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label="Send message"
              className="haven-btn-mint p-2.5 rounded-xl cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Fluffy Cloud Reaction Pop-up Bubble */}
      {bubbleText && !chatOpen && (
        <div className="pointer-events-auto flex flex-col items-end pr-2 animate-page-in">
          <div
            role="status"
            aria-live="polite"
            className="relative rounded-[28px] max-w-[270px] px-4 py-3 text-sm font-medium text-[#3d2b2e] bg-gradient-to-br from-[#fffdf9] via-[#fdf7fb] to-[#f5ecf8] border-2 border-[#d6c2e6] shadow-[0_12px_28px_-10px_rgba(155,126,184,0.42),0_0_0_3px_rgba(255,255,255,0.75)] flex items-start gap-2.5"
          >
            <p className="leading-snug flex-1">{bubbleText}</p>
            <button
              type="button"
              onClick={() => {
                setBubbleText(null);
                setExpression('happy');
              }}
              aria-label="Dismiss Mochi message"
              className="p-0.5 rounded-full text-[#7c6367] hover:text-[#3d2b2e] cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {/* Soft cloud thought puffs leading to Mochi */}
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full bg-[#fffbfe] border border-[#d6c2e6] mr-5 -mt-1 shadow-sm"
          />
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#fffbfe] border border-[#d6c2e6] mr-3 mt-0.5 shadow-sm"
          />
        </div>
      )}

      {/* Floating Mascot Button */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        aria-label="Open Mochi AI companion"
        title="Chat with Mochi ♡"
        className="pointer-events-auto rounded-full p-1 hover:scale-105 transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b5727b]"
      >
        <MochiMascot expression={expression} size={72} />
      </button>
    </div>
  );
};
