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
    <div className="space-y-5 text-[#3d2b2e]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#3d2b2e]">
            Daily Routine &amp; Hobbies
          </h1>
          <p className="text-sm text-[#7c6367]">
            Customize your routines, targets, and past check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {habits.length === 0 && (
            <button
              type="button"
              onClick={() => void loadStarterTemplate()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-[#c88d94]/35 bg-[#f6e6e8]/80 hover:bg-[#f6e6e8] text-[#3d2b2e] cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#b5727b]" />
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
          <Calendar className="w-4 h-4 shrink-0 text-[#b5727b]" />
          <label
            htmlFor="checkin-date-picker"
            className="text-xs font-medium text-[#7c6367]"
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
          <span className="hidden sm:inline text-xs text-[#7c6367]">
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
                  backgroundColor: active ? '#b5727b' : 'rgba(255,255,255,0.75)',
                  color: active ? '#ffffff' : '#7c6367',
                  borderColor: active ? '#b5727b' : 'rgba(200, 141, 148, 0.3)',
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
          <p className="text-sm text-[#7c6367]">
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
                      backgroundColor: done ? '#b5727b' : 'rgba(255,255,255,0.85)',
                      borderColor: done ? '#b5727b' : 'rgba(200, 141, 148, 0.4)',
                      color: '#ffffff',
                    }}
                  >
                    {done && <Check className="w-4 h-4" strokeWidth={2.8} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold truncate text-[#3d2b2e]">
                        {habit.name}
                      </p>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#f6e6e8] text-[#3d2b2e] border border-[#c88d94]/25">
                        {habit.category}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5 text-[#7c6367]">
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
                    className="p-2 rounded-full border border-[#c88d94]/30 bg-white/75 hover:bg-white text-[#7c6367] cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === habit.id ? (
                    <button
                      type="button"
                      onClick={() => void handleDelete(habit.id)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#b5727b] text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(habit.id)}
                      aria-label={`Delete ${habit.name}`}
                      className="p-2 rounded-full border border-[#c88d94]/30 bg-white/75 hover:bg-white text-[#7c6367] cursor-pointer"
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
