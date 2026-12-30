import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GrowthTreeCard } from '../components/GrowthTreeCard';
import type { DailyCheckIn, Habit } from '../types';
import { calculateGrowthTreeProgress } from '../utils/progress';

const SAMPLE_HABITS: Habit[] = [
  {
    id: 'h1',
    userId: 'u1',
    name: 'Morning Hydration',
    target: '2 glasses',
    category: 'Health',
    frequency: 'daily',
    createdAt: '2027-01-01T08:00:00.000Z',
  },
  {
    id: 'h2',
    userId: 'u1',
    name: 'Evening Reading',
    target: '15 mins',
    category: 'Learning',
    frequency: 'daily',
    createdAt: '2027-01-01T08:00:00.000Z',
  },
];

describe('Growth Tree progress & interactions', () => {
  it('starts at Stage 1 Seed when no habits are completed', () => {
    const result = calculateGrowthTreeProgress(SAMPLE_HABITS, {}, '2027-01-05');
    expect(result.stage).toBe(1);
    expect(result.stageName).toBe('Seed');
    expect(result.totalPoints).toBe(0);
    expect(result.isPausedToday).toBe(false);
  });

  it('grows across stages as habits are completed and pauses on missed days without resetting', () => {
    const checkIns: Record<string, DailyCheckIn> = {
      '2027-01-01': {
        date: '2027-01-01',
        completedHabitIds: ['h1', 'h2'],
        updatedAt: '2027-01-01T10:00:00.000Z',
      },
      '2027-01-02': {
        date: '2027-01-02',
        completedHabitIds: ['h1', 'h2'],
        updatedAt: '2027-01-02T10:00:00.000Z',
      },
    };

    // Each full day: 2*5 + 3 + 5 = 18 pts -> 2 days = 36 pts (Stage 3: Young Tree)
    const active = calculateGrowthTreeProgress(
      SAMPLE_HABITS,
      checkIns,
      '2027-01-02'
    );
    expect(active.stage).toBe(3);
    expect(active.stageName).toBe('Young Tree');
    expect(active.totalPoints).toBe(36);
    expect(active.isPausedToday).toBe(false);

    // Missing day 2027-01-03 pauses growth rather than destroying points or stage
    const missedDay = calculateGrowthTreeProgress(
      SAMPLE_HABITS,
      checkIns,
      '2027-01-03'
    );
    expect(missedDay.stage).toBe(3);
    expect(missedDay.totalPoints).toBe(36);
    expect(missedDay.isPausedToday).toBe(true);
  });

  it('opens the Growth Journey panel when the Growth Tree card is clicked', () => {
    const growth = calculateGrowthTreeProgress(SAMPLE_HABITS, {}, '2027-01-05');
    render(<GrowthTreeCard growth={growth} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Growth Tree: Stage 1 Seed/i })
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Growth Journey • Stage 1 of 6/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Every little step helps you bloom/i)
    ).toBeInTheDocument();
  });
});
