import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Crown, Save } from 'lucide-react';
import { ProgressRing } from '../components/ProgressRing';
import { useData } from '../contexts/DataContext';
import { MONTH_NAMES, parseDateKey } from '../utils/dates';
import { calculateMonthlyStats } from '../utils/progress';

export const MonthlyProgressPage: React.FC = () => {
  const { habits, checkIns, monthlyReflections, saveMonthlyReflection } =
    useData();

  const [monthIndex, setMonthIndex] = useState<number>(() => new Date().getMonth());
  const year = 2027;

  const stats = useMemo(
    () => calculateMonthlyStats(habits, checkIns, year, monthIndex),
    [habits, checkIns, year, monthIndex]
  );

  const existingReflection = monthlyReflections[stats.monthKey];
  const [highlight, setHighlight] = useState('');
  const [reflection, setReflection] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setHighlight(existingReflection?.highlight ?? '');
    setReflection(existingReflection?.reflection ?? '');
    setSavedNotice(false);
  }, [existingReflection, stats.monthKey]);

  const firstDayOffset = useMemo(() => {
    if (stats.dailyHeatmap.length === 0) return 0;
    return parseDateKey(stats.dailyHeatmap[0].date).getDay();
  }, [stats.dailyHeatmap]);

  const getHeatColor = (pct: number, total: number) => {
    if (total === 0 || pct === 0) return 'var(--ring-track)';
    if (pct < 35) return 'var(--bg-pastel-pink)';
    if (pct < 70) return 'var(--accent-soft)';
    if (pct < 100) return 'var(--accent-secondary)';
    return 'var(--accent-primary)';
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveMonthlyReflection(stats.monthKey, reflection, highlight);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Monthly Progress
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {stats.monthName} {year} overview calculated from your check-ins
          </p>
        </div>

        <select
          aria-label="Select month"
          value={monthIndex}
          onChange={(e) => setMonthIndex(Number(e.target.value))}
          className="px-4 py-2 rounded-xl border text-sm font-medium outline-none cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-delicate)',
            color: 'var(--text-plum)',
          }}
        >
          {MONTH_NAMES.map((name, idx) => (
            <option key={name} value={idx}>
              {name} 2027
            </option>
          ))}
        </select>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="planner-card p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Monthly Completion
            </p>
            <p
              className="font-display text-2xl font-semibold mt-1"
              style={{ color: 'var(--text-plum)' }}
            >
              {stats.totalCheckIns} / {stats.possibleCheckIns}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              total check-ins
            </p>
          </div>
          <ProgressRing percentage={stats.percentage} size={86} strokeWidth={8} />
        </div>

        <div className="planner-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Most Consistent Habit
            </p>
          </div>
          {stats.mostConsistentHabit ? (
            <>
              <p
                className="font-display text-2xl font-semibold truncate"
                style={{ color: 'var(--text-plum)' }}
              >
                {stats.mostConsistentHabit.habit.name}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                {stats.mostConsistentHabit.completedDays} of{' '}
                {stats.mostConsistentHabit.scheduledDays} scheduled days (
                {stats.mostConsistentHabit.percentage}%)
              </p>
            </>
          ) : (
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Log check-ins this month to reveal your top habit.
            </p>
          )}
        </div>

        <div className="planner-card p-5">
          <p className="text-xs font-medium mb-2.5" style={{ color: 'var(--text-muted)' }}>
            Weekly Breakdown
          </p>
          <div className="space-y-2">
            {stats.weeklyBreakdown.map((w) => (
              <div key={w.weekLabel} className="flex items-center gap-2 text-xs">
                <span className="w-14 shrink-0" style={{ color: 'var(--text-muted)' }}>
                  {w.weekLabel}
                </span>
                <div
                  className="flex-1 h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--ring-track)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${w.percentage}%`,
                      backgroundColor: 'var(--accent-primary)',
                    }}
                  />
                </div>
                <span
                  className="w-9 text-right font-medium"
                  style={{ color: 'var(--text-plum)' }}
                >
                  {w.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar Heatmap */}
      <section className="planner-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Calendar Heatmap
          </h2>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span>Less</span>
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--ring-track)' }} />
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--bg-pastel-pink)' }} />
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--accent-soft)' }} />
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--accent-secondary)' }} />
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--accent-primary)' }} />
            <span>More</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-[11px] mb-2" style={{ color: 'var(--text-muted)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: firstDayOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}
          {stats.dailyHeatmap.map((day) => (
            <div
              key={day.date}
              title={`${day.date}: ${day.completed}/${day.total} (${day.percentage}%)`}
              className="aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-medium border transition-transform hover:scale-105"
              style={{
                backgroundColor: getHeatColor(day.percentage, day.total),
                borderColor: 'var(--border-delicate)',
                color:
                  day.percentage >= 70 && day.total > 0
                    ? '#FFFFFF'
                    : 'var(--text-plum)',
              }}
            >
              <span>{day.dayNumber}</span>
              {day.total > 0 && day.percentage > 0 && (
                <span className="text-[9px] opacity-85">{day.percentage}%</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Habit-wise stats & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="planner-card p-6">
          <h2
            className="font-display text-2xl font-semibold mb-4"
            style={{ color: 'var(--text-plum)' }}
          >
            Habit-wise Consistency
          </h2>
          {stats.habitStats.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Add habits to see per-habit monthly progress.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.habitStats.map((item) => (
                <div key={item.habit.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span
                      className="font-medium truncate pr-2"
                      style={{ color: 'var(--text-plum)' }}
                    >
                      {item.habit.name}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {item.completedDays}/{item.scheduledDays} ({item.percentage}%)
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--ring-track)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="planner-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <h2
                className="font-display text-2xl font-semibold"
                style={{ color: 'var(--text-plum)' }}
              >
                Monthly Achievements
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stats.achievements.map((badge) => (
                <div
                  key={badge.id}
                  className="p-3.5 rounded-2xl border flex items-start gap-2.5"
                  style={{
                    backgroundColor: badge.unlocked
                      ? 'var(--bg-lavender)'
                      : 'var(--bg-cream)',
                    borderColor: badge.unlocked
                      ? 'var(--accent-primary)'
                      : 'var(--border-delicate)',
                    opacity: badge.unlocked ? 1 : 0.6,
                  }}
                >
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{
                      color: badge.unlocked
                        ? 'var(--accent-primary)'
                        : 'var(--text-muted)',
                    }}
                  />
                  <div>
                    <p
                      className="text-xs font-semibold"
                      style={{ color: 'var(--text-plum)' }}
                    >
                      {badge.title}
                    </p>
                    <p
                      className="text-[11px] mt-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {badge.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="planner-card p-6">
            <h2
              className="font-display text-2xl font-semibold mb-3"
              style={{ color: 'var(--text-plum)' }}
            >
              Monthly Reflection
            </h2>
            <form onSubmit={(e) => void handleSaveReflection(e)} className="space-y-3">
              <div>
                <label
                  htmlFor="month-highlight"
                  className="block text-xs font-medium mb-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Highlight of {stats.monthName}
                </label>
                <input
                  id="month-highlight"
                  type="text"
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                  placeholder="A proud moment or gentle shift..."
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-cream)',
                    borderColor: 'var(--border-delicate)',
                    color: 'var(--text-plum)',
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="month-reflection"
                  className="block text-xs font-medium mb-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Lessons &amp; Notes
                </label>
                <textarea
                  id="month-reflection"
                  rows={3}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="What worked well this month, and what feels lighter for next month?"
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none resize-y"
                  style={{
                    backgroundColor: 'var(--bg-cream)',
                    borderColor: 'var(--border-delicate)',
                    color: 'var(--text-plum)',
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--accent-primary)' }}>
                  {savedNotice ? 'Reflection saved ♡' : ''}
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Reflection
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};
