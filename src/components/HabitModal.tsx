import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { HABIT_CATEGORIES, HABIT_FREQUENCIES } from '../constants/habits';
import type { Habit, HabitCategory, HabitFrequency } from '../types';
import { validateHabitInput } from '../utils/validation';

interface HabitModalProps {
  isOpen: boolean;
  editingHabit?: Habit | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    target: string;
    category: HabitCategory;
    frequency: HabitFrequency;
    customDays?: number[];
  }) => Promise<void>;
}

const WEEKDAY_OPTIONS = [
  { day: 0, label: 'Sun' },
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
];

export const HabitModal: React.FC<HabitModalProps> = ({
  isOpen,
  editingHabit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Health');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setTarget(editingHabit.target);
      setCategory(editingHabit.category);
      setFrequency(editingHabit.frequency);
      setCustomDays(editingHabit.customDays ?? [1, 2, 3, 4, 5]);
    } else {
      setName('');
      setTarget('');
      setCategory('Health');
      setFrequency('daily');
      setCustomDays([1, 2, 3, 4, 5]);
    }
    setError(null);
  }, [editingHabit, isOpen]);

  if (!isOpen) return null;

  const toggleCustomDay = (day: number) => {
    setCustomDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateHabitInput({
      name,
      target,
      category,
      frequency,
      customDays: frequency === 'custom' ? customDays : undefined,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        target: target.trim(),
        category,
        frequency,
        customDays: frequency === 'custom' ? customDays : undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save habit.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3d2b2e]/25 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      <div className="haven-glass rounded-[28px] w-full max-w-md p-6 text-[#3d2b2e] animate-page-in">
        <div className="flex items-center justify-between mb-5">
          <h2 id="habit-modal-title" className="font-display text-2xl font-semibold text-[#3d2b2e]">
            {editingHabit ? 'Edit Habit' : 'New Habit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full bg-white/75 hover:bg-white text-[#7c6367] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl text-xs bg-[#f8e4e6] border border-[#d4969e] text-[#3d2b2e]"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="habit-name"
              className="block text-xs font-medium mb-1.5 text-[#7c6367]"
            >
              Habit Name
            </label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning walk, Read 15 pages"
              className="haven-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="habit-target"
              className="block text-xs font-medium mb-1.5 text-[#7c6367]"
            >
              Daily Target
            </label>
            <input
              id="habit-target"
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="e.g., 15 min, 2 L, 06:30"
              className="haven-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="habit-category"
              className="block text-xs font-medium mb-1.5 text-[#7c6367]"
            >
              Category
            </label>
            <select
              id="habit-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as HabitCategory)}
              className="haven-input w-full px-3.5 py-2.5 text-sm"
            >
              {HABIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="habit-frequency"
              className="block text-xs font-medium mb-1.5 text-[#7c6367]"
            >
              Frequency
            </label>
            <select
              id="habit-frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
              className="haven-input w-full px-3.5 py-2.5 text-sm"
            >
              {HABIT_FREQUENCIES.map((freq) => (
                <option key={freq.value} value={freq.value}>
                  {freq.label} — {freq.description}
                </option>
              ))}
            </select>
          </div>

          {frequency === 'custom' && (
            <div>
              <span className="block text-xs font-medium mb-2 text-[#7c6367]">
                Select Days
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((opt) => {
                  const selected = customDays.includes(opt.day);
                  return (
                    <button
                      key={opt.day}
                      type="button"
                      onClick={() => toggleCustomDay(opt.day)}
                      className="px-2.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: selected
                          ? '#b5727b'
                          : 'rgba(255,255,255,0.75)',
                        color: selected ? '#ffffff' : '#3d2b2e',
                        borderColor: selected
                          ? '#b5727b'
                          : 'rgba(200, 141, 148, 0.35)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium border border-[#c88d94]/35 text-[#7c6367] hover:bg-white/75 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="haven-btn-mint px-5 py-2 rounded-full text-sm cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingHabit ? 'Save Changes' : 'Add Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
