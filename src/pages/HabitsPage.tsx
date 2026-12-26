import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Edit2,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import { HABIT_CATEGORIES } from '../constants/habits';
import { useData } from '../contexts/DataContext';
import type { Habit, HabitCategory } from '../types';
import { formatReadableDate, getTodayKey } from '../utils/dates';
import { isHabitScheduledOnDate } from '../utils/progress';

interface HabitsPageProps {
  onOpenNewHabit: () => void;
  onEditHabit: (habit: Habit) => void;
}

export const HabitsPage: React.FC<HabitsPageProps> = ({
  onOpenNewHabit,
  onEditHabit,
}) => {
  const {
    habits,
    checkIns,
    toggleCheckIn,
    deleteHabit,
    loadStarterTemplate,
  } = useData();

  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | 'All'>('All');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'All') return habits;
    return habits.filter((h) => h.category === selectedCategory);
  }, [habits, selectedCategory]);

  const completedSet = useMemo(
    () => new Set(checkIns[selectedDate]?.completedHabitIds ?? []),
    [checkIns, selectedDate]
  );

  const handleDelete = async (habitId: string) => {
    await deleteHabit(habitId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-5 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            Daily Routine &amp; Hobbies
          </h1>
          <p className="text-sm text-white/65">
            Customize your routines, targets, and past check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {habits.length === 0 && (
            <button
              type="button"
              onClick={() => void loadStarterTemplate()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-white/20 bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Load 15-Habit Template
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="haven-btn-mint inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Habit
          </button>
        </div>
      </div>

      {/* Date Correction & Category Filter Bar */}
      <div className="haven-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--haven-m2)' }} />
          <label
            htmlFor="checkin-date-picker"
            className="text-xs font-medium text-white/75"
          >
            Check-in Date:
          </label>
          <input
            id="checkin-date-picker"
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="haven-input px-3 py-1.5 text-xs font-medium"
          />
          <span className="hidden sm:inline text-xs text-white/65">
            {formatReadableDate(selectedDate)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...HABIT_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  background: active ? 'var(--haven-grad)' : 'rgba(255,255,255,0.08)',
                  color: active ? '#142a26' : 'rgba(255,255,255,0.8)',
                  borderColor: active
                    ? 'rgba(255,255,255,0.45)'
                    : 'rgba(255,255,255,0.16)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Habit List */}
      {filteredHabits.length === 0 ? (
        <div className="haven-card p-10 text-center">
          <p className="text-sm text-white/70">
            {habits.length === 0
              ? 'No habits yet. Add your first habit or load the optional 15-habit starter template.'
              : 'No habits in this category.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHabits.map((habit) => {
            const scheduled = isHabitScheduledOnDate(habit, selectedDate);
            const done = completedSet.has(habit.id);

            return (
              <div
                key={habit.id}
                className="haven-card p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    disabled={!scheduled}
                    onClick={() => void toggleCheckIn(habit.id, selectedDate)}
                    aria-label={`Mark ${habit.name} as ${done ? 'incomplete' : 'complete'}`}
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      done ? 'animate-check-pop' : ''
                    }`}
                    style={{
                      background: done ? 'var(--haven-grad)' : 'rgba(255,255,255,0.1)',
                      borderColor: done ? 'transparent' : 'rgba(255,255,255,0.25)',
                      color: '#142a26',
                    }}
                  >
                    {done && <Check className="w-4 h-4" strokeWidth={2.8} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold truncate text-white">
                        {habit.name}
                      </p>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/12 text-white/85">
                        {habit.category}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5 text-white/65">
                      Target: {habit.target} · Schedule: {habit.frequency}
                      {!scheduled && ' (Not scheduled on this date)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditHabit(habit)}
                    aria-label={`Edit ${habit.name}`}
                    className="p-2 rounded-full border border-white/18 bg-white/8 hover:bg-white/18 text-white/85 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === habit.id ? (
                    <button
                      type="button"
                      onClick={() => void handleDelete(habit.id)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-500/80 text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(habit.id)}
                      aria-label={`Delete ${habit.name}`}
                      className="p-2 rounded-full border border-white/18 bg-white/8 hover:bg-white/18 text-white/85 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
