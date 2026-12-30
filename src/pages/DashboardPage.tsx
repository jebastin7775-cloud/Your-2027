import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  Plus,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { GrowthTreeCard } from '../components/GrowthTreeCard';
import { ProgressRing } from '../components/ProgressRing';
import { MOTIVATIONAL_MESSAGES } from '../constants/habits';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { formatReadableDate, getTodayKey } from '../utils/dates';
import {
  calculateCurrentStreak,
  calculateDailyProgress,
  calculateGrowthTreeProgress,
  calculateWeeklyProgress,
} from '../utils/progress';

interface DashboardPageProps {
  onOpenNewHabit: () => void;
  onNavigateTab: (tab: 'habits' | 'monthly' | 'yearly' | 'journal') => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenNewHabit,
  onNavigateTab,
}) => {
  const { user } = useAuth();
  const { habits, checkIns, toggleCheckIn, loadStarterTemplate, loading } =
    useData();

  const todayKey = getTodayKey();
  const [quoteIndex, setQuoteIndex] = useState<number>(() => {
    const daySeed = new Date().getDate();
    return daySeed % MOTIVATIONAL_MESSAGES.length;
  });
  const [celebratingId, setCelebratingId] = useState<string | null>(null);

  const daily = useMemo(
    () => calculateDailyProgress(habits, checkIns, todayKey),
    [habits, checkIns, todayKey]
  );

  const streak = useMemo(
    () => calculateCurrentStreak(habits, checkIns, todayKey),
    [habits, checkIns, todayKey]
  );

  const weekly = useMemo(
    () => calculateWeeklyProgress(habits, checkIns, todayKey),
    [habits, checkIns, todayKey]
  );

  const growthTree = useMemo(
    () => calculateGrowthTreeProgress(habits, checkIns, todayKey),
    [habits, checkIns, todayKey]
  );

  const completedSet = useMemo(
    () => new Set(checkIns[todayKey]?.completedHabitIds ?? []),
    [checkIns, todayKey]
  );

  const handleToggle = async (habitId: string) => {
    const wasCompleted = completedSet.has(habitId);
    if (!wasCompleted) {
      setCelebratingId(habitId);
      setTimeout(() => setCelebratingId(null), 900);
    }
    await toggleCheckIn(habitId, todayKey);
  };

  const cycleQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_MESSAGES.length);
  };

  const firstName = user?.displayName?.split(' ')[0] || 'Friend';

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="haven-card p-6 animate-pulse h-36" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="haven-card p-6 animate-pulse h-32" />
          <div className="haven-card p-6 animate-pulse h-32" />
          <div className="haven-card p-6 animate-pulse h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-[#3d2b2e]">
      {/* Greeting & Daily Completion Ring */}
      <section className="haven-card p-5 sm:p-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1 text-[#b5727b]">
              {formatReadableDate(todayKey)}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3d2b2e]">
              Welcome back, {firstName}
            </h1>
            <div className="mt-2 flex items-start gap-2">
              <p className="text-sm italic leading-relaxed text-[#7c6367]">
                “{MOTIVATIONAL_MESSAGES[quoteIndex]}”
              </p>
              <button
                type="button"
                onClick={cycleQuote}
                aria-label="Next motivational message"
                title="Show another message"
                className="p-1 rounded-lg shrink-0 cursor-pointer hover:bg-[#f6e6e8] transition-colors text-[#b5727b]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 self-start sm:self-center">
            <ProgressRing
              percentage={daily.percentage}
              size={104}
              strokeWidth={9}
              label="Today's completion"
            />
          </div>
        </div>

        {daily.total > 0 && daily.percentage === 100 && (
          <div className="haven-mint-card mt-4 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold">
            <Sparkles className="w-4 h-4 shrink-0 text-[#b5727b]" />
            <span>
              Every habit for today is complete. Take a quiet moment to celebrate your consistency!
            </span>
          </div>
        )}
      </section>

      {/* Key Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="haven-card p-5">
          <p className="text-xs font-medium text-[#7c6367]">Today’s Progress</p>
          <p className="font-display text-3xl font-semibold mt-1 text-[#3d2b2e]">
            {daily.completed} / {daily.total}
          </p>
          <p className="text-xs mt-1 text-[#7c6367]">
            {daily.pendingHabits.length === 0 && daily.total > 0
              ? 'All done for today'
              : `${daily.pendingHabits.length} pending`}
          </p>
        </div>

        <div className="haven-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#7c6367]">Current Streak</p>
            <Flame className="w-4 h-4 text-[#b5727b]" />
          </div>
          <p className="font-display text-3xl font-semibold mt-1 text-[#3d2b2e]">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs mt-1 text-[#7c6367]">
            {streak >= 7 ? 'Beautiful momentum!' : 'Show up gently each day'}
          </p>
        </div>

        <GrowthTreeCard growth={growthTree} />

        <div className="haven-card p-5">
          <p className="text-xs font-medium mb-2 text-[#7c6367]">Last 7 Days</p>
          <div className="flex items-end justify-between gap-1.5 h-14">
            {weekly.map((day) => (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center gap-1"
                title={`${day.label}: ${day.percentage}% (${day.completed}/${day.total})`}
              >
                <div
                  className="w-full rounded-full overflow-hidden flex items-end"
                  style={{
                    height: '36px',
                    backgroundColor: 'rgba(200, 141, 148, 0.18)',
                  }}
                >
                  <div
                    className="w-full rounded-full transition-all duration-500"
                    style={{
                      height: `${Math.max(day.percentage, day.completed > 0 ? 18 : 0)}%`,
                      background:
                        day.date === todayKey
                          ? 'linear-gradient(180deg, #b5727b, #d4969e)'
                          : 'rgba(212, 150, 158, 0.65)',
                    }}
                  />
                </div>
                <span
                  className="text-[10px]"
                  style={{
                    color: day.date === todayKey ? '#3d2b2e' : '#7c6367',
                    fontWeight: day.date === todayKey ? 700 : 400,
                  }}
                >
                  {day.label.slice(0, 2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Onboarding Empty State OR Today's Daily Routine & Hobbies Check-in */}
      {habits.length === 0 ? (
        <section className="haven-card p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-[#f6e6e8] text-[#b5727b]">
            <Wand2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
            Begin your 2027 rhythm
          </h2>
          <p className="text-sm max-w-md mx-auto leading-relaxed text-[#7c6367]">
            Start with a blank slate and add your own hobbies and daily routine,
            or load our 15-habit starter template and customize it anytime.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void loadStarterTemplate()}
              className="haven-btn-mint w-full sm:w-auto px-5 py-2.5 rounded-full text-sm cursor-pointer"
            >
              Load 15-Habit Starter Template
            </button>
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full text-sm font-semibold border border-[#c88d94]/35 bg-white/75 hover:bg-white text-[#3d2b2e] cursor-pointer"
            >
              Create Custom Habit
            </button>
          </div>
        </section>
      ) : (
        <section className="haven-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
                Today’s Routine &amp; Hobbies
              </h2>
              <p className="text-xs text-[#7c6367]">
                Tap a habit to mark it complete
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('journal')}
                className="px-3.5 py-2 rounded-full text-xs font-medium border border-[#c88d94]/30 bg-[#f6e6e8]/75 hover:bg-[#f6e6e8] text-[#3d2b2e] cursor-pointer"
              >
                Write in Journal
              </button>
              <button
                type="button"
                onClick={onOpenNewHabit}
                className="haven-btn-mint inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Habit
              </button>
            </div>
          </div>

          {daily.total === 0 ? (
            <p className="text-sm py-6 text-center text-[#7c6367]">
              No habits are scheduled for today. Visit Habits to adjust schedules.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[...daily.pendingHabits, ...daily.completedHabits].map((habit) => {
                const done = completedSet.has(habit.id);
                const celebrating = celebratingId === habit.id;
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => void handleToggle(habit.id)}
                    className={`relative flex items-center justify-between gap-3 p-4 rounded-[20px] border text-left transition-all cursor-pointer active:scale-[0.99] ${
                      done ? 'haven-mint-card' : 'haven-card'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate text-[#3d2b2e] ${
                          done ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {habit.name}
                      </p>
                      <p className="text-xs mt-0.5 text-[#7c6367]">
                        {habit.target} · {habit.category}
                      </p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                        done ? 'animate-check-pop' : ''
                      }`}
                      style={{
                        backgroundColor: done ? '#b5727b' : 'rgba(255,255,255,0.85)',
                        borderColor: done ? '#b5727b' : 'rgba(200, 141, 148, 0.4)',
                        color: '#ffffff',
                      }}
                    >
                      {done && <Check className="w-4 h-4" strokeWidth={2.5} />}
                    </span>

                    {celebrating && (
                      <span
                        aria-hidden="true"
                        className="animate-petal-burst absolute right-4 top-2 text-sm pointer-events-none"
                      >
                        🌸
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
