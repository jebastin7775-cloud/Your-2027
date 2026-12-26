import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  Plus,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { ProgressRing } from '../components/ProgressRing';
import { MOTIVATIONAL_MESSAGES } from '../constants/habits';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { formatReadableDate, getTodayKey } from '../utils/dates';
import {
  calculateCurrentStreak,
  calculateDailyProgress,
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
      <div className="space-y-6">
        <div className="planner-card p-6 animate-pulse h-36" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="planner-card p-6 animate-pulse h-32" />
          <div className="planner-card p-6 animate-pulse h-32" />
          <div className="planner-card p-6 animate-pulse h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting & Motivation Banner */}
      <section className="planner-card p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p
              className="text-xs font-medium uppercase tracking-widest mb-1"
              style={{ color: 'var(--accent-primary)' }}
            >
              {formatReadableDate(todayKey)}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-semibold"
              style={{ color: 'var(--text-plum)' }}
            >
              Welcome back, {firstName}
            </h1>
            <div className="mt-2.5 flex items-start gap-2">
              <p
                className="text-sm italic leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                “{MOTIVATIONAL_MESSAGES[quoteIndex]}”
              </p>
              <button
                type="button"
                onClick={cycleQuote}
                aria-label="Next motivational message"
                title="Show another message"
                className="p-1 rounded-lg shrink-0 cursor-pointer hover:opacity-75 transition-opacity"
                style={{ color: 'var(--accent-primary)' }}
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
          <div
            className="mt-5 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-blush)',
              color: 'var(--text-plum)',
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <span>
              Every habit for today is complete. Take a quiet moment to celebrate your consistency!
            </span>
          </div>
        )}
      </section>

      {/* Key Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="planner-card planner-card-hover p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Today’s Progress
          </p>
          <p
            className="font-display text-3xl font-semibold mt-1"
            style={{ color: 'var(--text-plum)' }}
          >
            {daily.completed} / {daily.total}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {daily.pendingHabits.length === 0 && daily.total > 0
              ? 'All done for today'
              : `${daily.pendingHabits.length} pending`}
          </p>
        </div>

        <div className="planner-card planner-card-hover p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Current Streak
            </p>
            <Flame
              className="w-4 h-4"
              style={{ color: 'var(--accent-secondary)' }}
            />
          </div>
          <p
            className="font-display text-3xl font-semibold mt-1"
            style={{ color: 'var(--text-plum)' }}
          >
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {streak >= 7
              ? 'Beautiful momentum!'
              : 'Show up gently each day'}
          </p>
        </div>

        <div className="planner-card planner-card-hover p-5">
          <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
            Last 7 Days
          </p>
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
                    backgroundColor: 'var(--ring-track)',
                  }}
                >
                  <div
                    className="w-full rounded-full transition-all duration-500"
                    style={{
                      height: `${Math.max(day.percentage, day.completed > 0 ? 18 : 0)}%`,
                      backgroundColor:
                        day.date === todayKey
                          ? 'var(--accent-primary)'
                          : 'var(--accent-secondary)',
                    }}
                  />
                </div>
                <span
                  className="text-[10px]"
                  style={{
                    color:
                      day.date === todayKey
                        ? 'var(--text-plum)'
                        : 'var(--text-muted)',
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

      {/* Onboarding Empty State OR Today's Quick Check-in */}
      {habits.length === 0 ? (
        <section className="planner-card p-7 text-center space-y-4">
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: 'var(--bg-lavender)' }}
          >
            <Wand2 className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
          </div>
          <h2
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Begin your 2027 rhythm
          </h2>
          <p
            className="text-sm max-w-md mx-auto leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            Start with a blank slate and add your own habits, or load our
            optional 15-habit starter template and customize it anytime.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void loadStarterTemplate()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              }}
            >
              Load 15-Habit Starter Template
            </button>
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-medium border cursor-pointer"
              style={{
                borderColor: 'var(--border-delicate)',
                color: 'var(--text-plum)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              Create Custom Habit
            </button>
          </div>
        </section>
      ) : (
        <section className="planner-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2
                className="font-display text-2xl font-semibold"
                style={{ color: 'var(--text-plum)' }}
              >
                Today’s Check-in
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Tap a habit to mark it complete
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('journal')}
                className="px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer"
                style={{
                  borderColor: 'var(--border-delicate)',
                  color: 'var(--text-plum)',
                  backgroundColor: 'var(--bg-blush)',
                }}
              >
                Write in Journal
              </button>
              <button
                type="button"
                onClick={onOpenNewHabit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Habit
              </button>
            </div>
          </div>

          {daily.total === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>
              No habits are scheduled for today. Visit Habits to adjust schedules.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...daily.pendingHabits, ...daily.completedHabits].map((habit) => {
                const done = completedSet.has(habit.id);
                const celebrating = celebratingId === habit.id;
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => void handleToggle(habit.id)}
                    className="relative flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.99]"
                    style={{
                      backgroundColor: done
                        ? 'var(--bg-lavender)'
                        : 'var(--bg-cream)',
                      borderColor: done
                        ? 'var(--accent-primary)'
                        : 'var(--border-delicate)',
                    }}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          done ? 'line-through opacity-75' : ''
                        }`}
                        style={{ color: 'var(--text-plum)' }}
                      >
                        {habit.name}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {habit.target} · {habit.category}
                      </p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                        done ? 'animate-check-pop' : ''
                      }`}
                      style={{
                        backgroundColor: done
                          ? 'var(--accent-primary)'
                          : 'var(--bg-surface)',
                        borderColor: done
                          ? 'var(--accent-primary)'
                          : 'var(--border-delicate)',
                        color: '#FFFFFF',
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
