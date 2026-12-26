import { describe, expect, it } from 'vitest';
import type { Habit, JournalEntry } from '../types';
import { isYearEndUnlocked } from '../utils/dates';
import {
  calculateCurrentStreak,
  calculateDailyProgress,
  calculateLongestStreak,
  calculateMonthlyStats,
  calculateYearlyStats,
  isHabitScheduledOnDate,
  type CheckInMap,
} from '../utils/progress';

const makeHabit = (
  id: string,
  overrides: Partial<Habit> = {}
): Habit => ({
  id,
  userId: 'user-1',
  name: `Habit ${id}`,
  target: '15 min',
  category: 'Health',
  frequency: 'daily',
  createdAt: '2027-01-01T00:00:00.000Z',
  ...overrides,
});

describe('Habit scheduling and progress calculations', () => {
  it('respects daily, weekdays, weekends, and custom schedules', () => {
    const weekdayHabit = makeHabit('w', { frequency: 'weekdays' });
    const weekendHabit = makeHabit('we', { frequency: 'weekends' });
    const customHabit = makeHabit('c', { frequency: 'custom', customDays: [1, 3] });

    // 2027-01-01 is Friday (5), 2027-01-02 is Saturday (6), 2027-01-04 is Monday (1)
    expect(isHabitScheduledOnDate(weekdayHabit, '2027-01-01')).toBe(true);
    expect(isHabitScheduledOnDate(weekdayHabit, '2027-01-02')).toBe(false);
    expect(isHabitScheduledOnDate(weekendHabit, '2027-01-02')).toBe(true);
    expect(isHabitScheduledOnDate(customHabit, '2027-01-04')).toBe(true);
    expect(isHabitScheduledOnDate(customHabit, '2027-01-05')).toBe(false);
  });

  it('calculates daily progress accurately', () => {
    const habits = [makeHabit('1'), makeHabit('2')];
    const checkIns: CheckInMap = {
      '2027-01-05': {
        date: '2027-01-05',
        completedHabitIds: ['1'],
        updatedAt: '2027-01-05T10:00:00.000Z',
      },
    };
    const summary = calculateDailyProgress(habits, checkIns, '2027-01-05');
    expect(summary.completed).toBe(1);
    expect(summary.total).toBe(2);
    expect(summary.percentage).toBe(50);
    expect(summary.completedHabits).toHaveLength(1);
    expect(summary.pendingHabits).toHaveLength(1);
  });

  it('calculates current and longest streaks', () => {
    const habits = [makeHabit('1')];
    const checkIns: CheckInMap = {
      '2027-01-01': { date: '2027-01-01', completedHabitIds: ['1'], updatedAt: '' },
      '2027-01-02': { date: '2027-01-02', completedHabitIds: ['1'], updatedAt: '' },
      '2027-01-03': { date: '2027-01-03', completedHabitIds: ['1'], updatedAt: '' },
      '2027-01-05': { date: '2027-01-05', completedHabitIds: ['1'], updatedAt: '' },
      '2027-01-06': { date: '2027-01-06', completedHabitIds: ['1'], updatedAt: '' },
    };

    expect(calculateCurrentStreak(habits, checkIns, '2027-01-06')).toBe(2);
    expect(calculateLongestStreak(habits, checkIns, 2027)).toBe(3);
  });

  it('calculates monthly stats and identifies most consistent habit', () => {
    const habits = [
      makeHabit('a', { name: 'Read' }),
      makeHabit('b', { name: 'Meditate' }),
    ];
    const checkIns: CheckInMap = {
      '2027-02-01': { date: '2027-02-01', completedHabitIds: ['a', 'b'], updatedAt: '' },
      '2027-02-02': { date: '2027-02-02', completedHabitIds: ['a'], updatedAt: '' },
    };

    const stats = calculateMonthlyStats(habits, checkIns, 2027, 1); // Feb 2027 (28 days)
    expect(stats.totalCheckIns).toBe(3);
    expect(stats.possibleCheckIns).toBe(56);
    expect(stats.mostConsistentHabit?.habit.id).toBe('a');
    expect(stats.mostConsistentHabit?.completedDays).toBe(2);
    expect(stats.achievements.find((x) => x.id === 'perfect-day')?.unlocked).toBe(true);
  });

  it('calculates yearly stats and journal counts', () => {
    const habits = [makeHabit('a')];
    const checkIns: CheckInMap = {
      '2027-03-10': { date: '2027-03-10', completedHabitIds: ['a'], updatedAt: '' },
    };
    const journals: JournalEntry[] = [
      {
        id: '2027-03-10',
        userId: 'user-1',
        date: '2027-03-10',
        prompts: {
          happy: 'Sunny walk',
          accomplished: 'Finished chapter',
          improve: 'Sleep earlier',
          grateful: 'Good health',
          priority: 'Deep work',
        },
        notes: '',
        updatedAt: '',
      },
    ];

    const yearly = calculateYearlyStats(habits, checkIns, journals, 2027);
    expect(yearly.totalCheckIns).toBe(1);
    expect(yearly.totalJournalEntries).toBe(1);
    expect(yearly.monthlyComparison).toHaveLength(12);
    expect(yearly.yearHeatmap).toHaveLength(365);
  });

  it('unlocks year-end reflection only on or after December 31, 2027', () => {
    expect(isYearEndUnlocked('2027-12-30')).toBe(false);
    expect(isYearEndUnlocked('2027-12-31')).toBe(true);
    expect(isYearEndUnlocked('2028-01-01')).toBe(true);
  });
});
