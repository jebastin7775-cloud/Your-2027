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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Your Habits
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Customize your routines, targets, and past check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {habits.length === 0 && (
            <button
              type="button"
              onClick={() => void loadStarterTemplate()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border cursor-pointer"
              style={{
                borderColor: 'var(--border-delicate)',
                backgroundColor: 'var(--bg-blush)',
                color: 'var(--text-plum)',
              }}
            >
              <Wand2 className="w-3.5 h-3.5" />
              Load 15-Habit Template
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
            style={{
              background:
                'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            }}
          >
            <Plus className="w-4 h-4" />
            Add Habit
          </button>
        </div>
      </div>

      {/* Date Correction & Category Filter Bar */}
      <div className="planner-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <label
            htmlFor="checkin-date-picker"
            className="text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Check-in Date:
          </label>
          <input
            id="checkin-date-picker"
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border text-xs font-medium outline-none"
            style={{
              backgroundColor: 'var(--bg-cream)',
              borderColor: 'var(--border-delicate)',
              color: 'var(--text-plum)',
            }}
          />
          <span className="hidden sm:inline text-xs" style={{ color: 'var(--text-muted)' }}>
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
                className="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active
                    ? 'var(--accent-primary)'
                    : 'var(--bg-cream)',
                  color: active ? '#FFFFFF' : 'var(--text-muted)',
                  borderColor: active
                    ? 'var(--accent-primary)'
                    : 'var(--border-delicate)',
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
        <div className="planner-card p-10 text-center">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {habits.length === 0
              ? 'No habits yet. Add your first habit or load the optional starter template.'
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
                className="planner-card p-4 flex items-center justify-between gap-4"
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
                      backgroundColor: done
                        ? 'var(--accent-primary)'
                        : 'var(--bg-cream)',
                      borderColor: done
                        ? 'var(--accent-primary)'
                        : 'var(--border-delicate)',
                      color: '#FFFFFF',
                    }}
                  >
                    {done && <Check className="w-4 h-4" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className="text-sm font-semibold truncate"
                        style={{ color: 'var(--text-plum)' }}
                      >
                        {habit.name}
                      </p>
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-lavender)',
                          color: 'var(--text-plum)',
                        }}
                      >
                        {habit.category}
                      </span>
                    </div>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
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
                    className="p-2 rounded-xl border cursor-pointer hover:opacity-80"
                    style={{
                      borderColor: 'var(--border-delicate)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === habit.id ? (
                    <button
                      type="button"
                      onClick={() => void handleDelete(habit.id)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-secondary)' }}
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(habit.id)}
                      aria-label={`Delete ${habit.name}`}
                      className="p-2 rounded-xl border cursor-pointer hover:opacity-80"
                      style={{
                        borderColor: 'var(--border-delicate)',
                        color: 'var(--text-muted)',
                      }}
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
