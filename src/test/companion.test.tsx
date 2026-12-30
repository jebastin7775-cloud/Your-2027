import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MochiCompanion } from '../components/MochiCompanion';
import { AuthProvider } from '../contexts/AuthContext';
import { DataProvider } from '../contexts/DataContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import {
  buildFallbackReply,
  getContextualGreeting,
} from '../services/companionAi';
import type { CompanionEvent, CompanionStats } from '../types';

const ZERO_STATS: CompanionStats = {
  displayName: 'Alex',
  dailyCompleted: 0,
  dailyTotal: 3,
  dailyPercentage: 0,
  pendingHabitNames: ['Hydrate', 'Read', 'Walk'],
  streak: 0,
  weeklyCompleted: 0,
  monthlyPercentage: 0,
  growthStageName: 'Seed',
  growthPoints: 0,
};

function renderWithProviders(latestEvent: CompanionEvent | null = null) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MochiCompanion latestEvent={latestEvent} />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('Mochi AI Companion', () => {
  it('builds grounded fallback replies without inventing progress', () => {
    const celebrateZero = buildFallbackReply(
      'Celebrate my achievement.',
      ZERO_STATS
    );
    expect(celebrateZero).toContain('first habit');
    expect(celebrateZero).not.toContain('100%');

    const plan = buildFallbackReply('Help me plan today.', ZERO_STATS);
    expect(plan).toContain('Hydrate');
    expect(plan).toContain('0 of 3');
  });

  it('returns a supportive, guilt-free greeting when returning after a break', () => {
    const msg = getContextualGreeting({
      streak: 0,
      weeklyCompleted: 0,
      monthlyPercentage: 0,
      daysSinceLastCheckIn: 4,
    });
    expect(msg).toContain('Welcome back');
  });

  it('shows pop-up on habit completion, deduplicates same event, and opens chat', async () => {
    const event: CompanionEvent = {
      id: '2027-01-01:h1:1',
      type: 'habit_completed',
      habitName: 'Hydrate',
      completedToday: 1,
      totalToday: 3,
      streak: 1,
    };

    const { rerender } = renderWithProviders(event);
    const status = await screen.findByRole('status');
    const firstText = status.textContent;
    expect(firstText).toBeTruthy();

    // Re-rendering with the exact same event id does not replace or duplicate the message
    rerender(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <MochiCompanion latestEvent={event} />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    );
    expect(screen.getByRole('status').textContent).toBe(firstText);

    // Clicking Mochi opens the chat panel and responds to quick prompts
    fireEvent.click(
      screen.getByRole('button', { name: /Open Mochi AI companion/i })
    );
    expect(
      screen.getByRole('region', { name: /Chat with Mochi/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Motivate me.' }));
    await waitFor(() => {
      expect(screen.getByText(/every little step helps you bloom/i)).toBeInTheDocument();
    });
  });
});
