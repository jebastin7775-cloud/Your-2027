import React, { useMemo, useState } from 'react';
import { Award, BookOpen, Flame, Lock, Save, Sparkles } from 'lucide-react';
import { ProgressRing } from '../components/ProgressRing';
import { useData } from '../contexts/DataContext';
import { daysUntilYearEnd, isYearEndUnlocked } from '../utils/dates';
import { calculateYearlyStats } from '../utils/progress';

export const YearlyOverviewPage: React.FC = () => {
  const { habits, checkIns, journalEntries, settings, updateSettings } =
    useData();

  const year = 2027;
  const stats = useMemo(
    () => calculateYearlyStats(habits, checkIns, journalEntries, year),
    [habits, checkIns, journalEntries]
  );

  const unlockedYearEnd = isYearEndUnlocked();
  const daysLeft = daysUntilYearEnd();
  const [yearEndText, setYearEndText] = useState(
    settings.yearEndReflection ?? ''
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveYearEnd = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({ yearEndReflection: yearEndText });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5 text-[#3d2b2e]">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#3d2b2e]">
          Your 2027 in Review
        </h1>
        <p className="text-sm text-[#7c6367]">
          Every small check-in woven into a full year of growth.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="haven-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#7c6367]">2027 Completion</p>
            <p className="font-display text-3xl font-semibold mt-1 text-[#3d2b2e]">
              {stats.overallPercentage}%
            </p>
          </div>
          <ProgressRing
            percentage={stats.overallPercentage}
            size={72}
            strokeWidth={7}
          />
        </div>

        <div className="haven-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7c6367]">
            <Sparkles className="w-3.5 h-3.5 text-[#b5727b]" />
            Total Check-ins
          </div>
          <p className="font-display text-3xl font-semibold mt-2 text-[#3d2b2e]">
            {stats.totalCheckIns}
          </p>
          <p className="text-xs mt-1 text-[#7c6367]">habits completed in 2027</p>
        </div>

        <div className="haven-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7c6367]">
            <Flame className="w-3.5 h-3.5 text-[#b5727b]" />
            Longest Streak
          </div>
          <p className="font-display text-3xl font-semibold mt-2 text-[#3d2b2e]">
            {stats.longestStreak} {stats.longestStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs mt-1 text-[#7c6367]">best 2027 run</p>
        </div>

        <div className="haven-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#7c6367]">
            <BookOpen className="w-3.5 h-3.5 text-[#b5727b]" />
            Journal Entries
          </div>
          <p className="font-display text-3xl font-semibold mt-2 text-[#3d2b2e]">
            {stats.totalJournalEntries}
          </p>
          <p className="text-xs mt-1 text-[#7c6367]">private reflections saved</p>
        </div>
      </div>

      {/* Monthly Performance Comparison */}
      <section className="haven-card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-semibold mb-4 text-[#3d2b2e]">
          Monthly Performance Comparison
        </h2>
        <div className="grid grid-cols-12 gap-2 items-end h-44 pt-4">
          {stats.monthlyComparison.map((m) => (
            <div
              key={m.label}
              className="flex flex-col items-center gap-1.5 h-full justify-end"
              title={`${m.label} 2027: ${m.percentage}% (${m.checkIns} check-ins)`}
            >
              <span className="text-[10px] text-[#7c6367]">
                {m.percentage > 0 ? `${m.percentage}%` : ''}
              </span>
              <div
                className="w-full max-w-[28px] rounded-t-xl overflow-hidden flex items-end bg-[#f6e6e8]"
                style={{ height: '110px' }}
              >
                <div
                  className="w-full rounded-t-xl transition-all duration-500"
                  style={{
                    height: `${Math.max(m.percentage, m.checkIns > 0 ? 8 : 0)}%`,
                    background: 'linear-gradient(180deg, #b5727b, #d4969e)',
                  }}
                />
              </div>
              <span className="text-[11px] font-medium text-[#3d2b2e]">
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 365-Day Year-in-Review Heatmap */}
      <section className="haven-card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-semibold mb-1.5 text-[#3d2b2e]">
          365-Day Growth Mosaic
        </h2>
        <p className="text-xs mb-4 text-[#7c6367]">
          Every square represents one day of 2027.
        </p>
        <div className="flex flex-wrap gap-1">
          {stats.yearHeatmap.map((d) => {
            let bg = 'rgba(200, 141, 148, 0.16)';
            if (d.percentage > 0 && d.percentage < 40) bg = '#f8e4e6';
            else if (d.percentage >= 40 && d.percentage < 75) bg = '#edd3d7';
            else if (d.percentage >= 75 && d.percentage < 100) bg = '#d4969e';
            else if (d.percentage === 100) bg = '#b5727b';

            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.percentage}%`}
                className="w-2.5 h-2.5 rounded-[3px]"
                style={{ backgroundColor: bg }}
              />
            );
          })}
        </div>
      </section>

      {/* Habit Consistency & Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="haven-card p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold mb-4 text-[#3d2b2e]">
            Habit-wise Yearly Consistency
          </h2>
          {stats.habitConsistency.length === 0 ? (
            <p className="text-sm text-[#7c6367]">
              Add habits to track your yearly consistency.
            </p>
          ) : (
            <div className="haven-scroll space-y-3 max-h-80 overflow-y-auto pr-1">
              {stats.habitConsistency.map((item) => (
                <div key={item.habit.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium truncate pr-2 text-[#3d2b2e]">
                      {item.habit.name}
                    </span>
                    <span className="text-[#7c6367]">
                      {item.completedDays} days ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden bg-[#f6e6e8]">
                    <div
                      className="h-full rounded-full"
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

        <section className="haven-card p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-[#b5727b]" />
            <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
              Personal Milestones
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.milestones.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl border ${
                  m.unlocked
                    ? 'haven-mint-card'
                    : 'bg-white/55 border-[#c88d94]/25 opacity-65'
                }`}
              >
                <p className="text-xs font-semibold text-[#3d2b2e]">
                  {m.unlocked ? '✨ ' : ''}
                  {m.title}
                </p>
                <p className="text-[11px] mt-1 text-[#7c6367]">{m.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Year-End Reflection (Unlocked Dec 31, 2027) */}
      <section className="haven-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
            2027 Year-End Reflection
          </h2>
          {!unlockedYearEnd && (
            <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#f6e6e8] text-[#3d2b2e] border border-[#c88d94]/30">
              <Lock className="w-3.5 h-3.5 text-[#b5727b]" />
              Unlocks Dec 31, 2027 ({daysLeft} days)
            </span>
          )}
        </div>

        {unlockedYearEnd ? (
          <form onSubmit={(e) => void handleSaveYearEnd(e)} className="space-y-3">
            <p className="text-sm text-[#7c6367]">
              You made it to the final day of 2027. Write a letter to yourself
              about who you became this year.
            </p>
            <textarea
              rows={4}
              value={yearEndText}
              onChange={(e) => setYearEndText(e.target.value)}
              placeholder="Dear 2027 me..."
              className="haven-input w-full px-3.5 py-2.5 text-sm"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#b5727b]">
                {savedNotice ? 'Year-end reflection saved ♡' : ''}
              </span>
              <button
                type="submit"
                className="haven-btn-mint inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Year-End Reflection
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm leading-relaxed text-[#7c6367]">
            This keepsake reflection unlocks on <strong>December 31, 2027</strong>.
            Keep showing up one day at a time—your future self will love reading
            what you accomplished.
          </p>
        )}
      </section>
    </div>
  );
};
