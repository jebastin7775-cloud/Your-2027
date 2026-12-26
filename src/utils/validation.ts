import type { HabitCategory, HabitFrequency } from '../types';
import { HABIT_CATEGORIES } from '../constants/habits';

export interface HabitFormInput {
  name: string;
  target: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays?: number[];
}

export function validateHabitInput(input: HabitFormInput): string | null {
  const trimmedName = input.name.trim();
  const trimmedTarget = input.target.trim();

  if (!trimmedName) {
    return 'Please enter a habit name.';
  }
  if (trimmedName.length > 60) {
    return 'Habit name must be 60 characters or fewer.';
  }
  if (!trimmedTarget) {
    return 'Please enter a target (e.g. "15 min" or "06:30").';
  }
  if (trimmedTarget.length > 30) {
    return 'Target must be 30 characters or fewer.';
  }
  if (!HABIT_CATEGORIES.includes(input.category)) {
    return 'Please select a valid category.';
  }
  if (input.frequency === 'custom' && (!input.customDays || input.customDays.length === 0)) {
    return 'Please select at least one day for a custom schedule.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Please enter a password.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}
