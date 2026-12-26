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

  const getHeatStyle = (pct: number, total: number): React.CSSProperties => {
    if (total === 0 || pct === 0) {
      return { backgroundColor: 'rgba(255,255,255,0.55)', color: '#7c6367' };
    }
    if (pct < 35) {
      return { backgroundColor: '#f8e4e6', color: '#3d2b2e' };
    }
    if (pct < 70) {
      return { backgroundColor: '#edd3d7', color: '#3d2b2e' };
    }
    if (pct < 100) {
      return { backgroundColor: '#d4969e', color: '#ffffff' };
    }
    return { backgroundColor: '#b5727b', color: '#ffffff' };
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveMonthlyReflection(stats.monthKey, reflection, highlight);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5 text-[#3d2b2e]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#3d2b2e]">
            Monthly Progress
          </h1>
          <p className="text-sm text-[#7c6367]">
            {stats.monthName} {year} overview calculated from your check-ins
          </p>
        </div>

        <select
          aria-label="Select month"
          value={monthIndex}
          onChange={(e) => setMonthIndex(Number(e.target.value))}
          className="haven-input px-4 py-2 text-sm font-medium cursor-pointer"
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
        <div className="haven-card p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#7c6367]">Monthly Completion</p>
            <p className="font-display text-3xl font-semibold mt-1 text-[#3d2b2e]">
              {stats.totalCheckIns} / {stats.possibleCheckIns}
            </p>
            <p className="text-xs mt-1 text-[#7c6367]">total check-ins</p>
          </div>
          <ProgressRing percentage={stats.percentage} size={86} strokeWidth={8} />
        </div>

        <div className="haven-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-4 h-4 text-[#b5727b]" />
            <p className="text-xs font-medium text-[#7c6367]">Most Consistent Habit</p>
          </div>
          {stats.mostConsistentHabit ? (
            <>
              <p className="font-display text-2xl font-semibold truncate text-[#3d2b2e] mt-1">
                {stats.mostConsistentHabit.habit.name}
              </p>
              <p className="text-xs mt-1 text-[#7c6367]">
                {stats.mostConsistentHabit.completedDays} of{' '}
                {stats.mostConsistentHabit.scheduledDays} scheduled days (
                {stats.mostConsistentHabit.percentage}%)
              </p>
            </>
          ) : (
            <p className="text-sm mt-2 text-[#7c6367]">
              Log check-ins this month to reveal your top habit.
            </p>
          )}
        </div>

        <div className="haven-card p-5">
          <p className="text-xs font-medium mb-2.5 text-[#7c6367]">Weekly Breakdown</p>
          <div className="space-y-2">
            {stats.weeklyBreakdown.map((w) => (
              <div key={w.weekLabel} className="flex items-center gap-2 text-xs">
                <span className="w-14 shrink-0 text-[#7c6367]">{w.weekLabel}</span>
                <div className="flex-1 h-2 rounded-full overflow-hidden bg-[#f6e6e8]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${w.percentage}%`,
                      background: 'linear-gradient(90deg, #d4969e, #b5727b)',
                    }}
                  />
                </div>
                <span className="w-9 text-right font-semibold text-[#3d2b2e]">
                  {w.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar Heatmap */}
      <section className="haven-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
            Calendar Heatmap
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] text-[#7c6367]">
            <span>Less</span>
            <span className="w-3 h-3 rounded-sm bg-white/70 border border-[#c88d94]/25" />
            <span className="w-3 h-3 rounded-sm bg-[#f8e4e6]" />
            <span className="w-3 h-3 rounded-sm bg-[#edd3d7]" />
            <span className="w-3 h-3 rounded-sm bg-[#d4969e]" />
            <span className="w-3 h-3 rounded-sm bg-[#b5727b]" />
            <span>More</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-[11px] mb-2 text-[#7c6367]">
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
              className="aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-semibold border border-[#c88d94]/25 transition-transform hover:scale-105"
              style={getHeatStyle(day.percentage, day.total)}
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="haven-card p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold mb-4 text-[#3d2b2e]">
            Habit-wise Consistency
          </h2>
          {stats.habitStats.length === 0 ? (
            <p className="text-sm text-[#7c6367]">
              Add habits to see per-habit monthly progress.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.habitStats.map((item) => (
                <div key={item.habit.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium truncate pr-2 text-[#3d2b2e]">
                      {item.habit.name}
                    </span>
                    <span className="text-[#7c6367]">
                      {item.completedDays}/{item.scheduledDays} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-[#f6e6e8]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        background: 'linear-gradient(90deg, #d4969e, #b5727b)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="haven-card p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-[#b5727b]" />
              <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
                Monthly Achievements
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stats.achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-2.5 ${
                    badge.unlocked
                      ? 'haven-mint-card'
                      : 'bg-white/55 border-[#c88d94]/25 opacity-65'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#b5727b]" />
                  <div>
                    <p className="text-xs font-semibold text-[#3d2b2e]">{badge.title}</p>
                    <p className="text-[11px] mt-0.5 text-[#7c6367]">
                      {badge.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="haven-card p-5 sm:p-6">
            <h2 className="font-display text-2xl font-semibold mb-3 text-[#3d2b2e]">
              Monthly Reflection
            </h2>
            <form onSubmit={(e) => void handleSaveReflection(e)} className="space-y-3">
              <div>
                <label
                  htmlFor="month-highlight"
                  className="block text-xs font-medium mb-1 text-[#7c6367]"
                >
                  Highlight of {stats.monthName}
                </label>
                <input
                  id="month-highlight"
                  type="text"
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                  placeholder="A proud moment or gentle shift..."
                  className="haven-input w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="month-reflection"
                  className="block text-xs font-medium mb-1 text-[#7c6367]"
                >
                  Lessons &amp; Notes
                </label>
                <textarea
                  id="month-reflection"
                  rows={3}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="What worked well this month, and what feels lighter for next month?"
                  className="haven-input w-full px-3.5 py-2 text-sm resize-y"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#b5727b]">
                  {savedNotice ? 'Reflection saved ♡' : ''}
                </span>
                <button
                  type="submit"
                  className="haven-btn-mint inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs cursor-pointer"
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
