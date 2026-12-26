import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('Your 2027 App end-to-end flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('allows signing up, loading starter habits, and checking in', async () => {
    render(<App />);

    // Switch to sign up
    fireEvent.click(screen.getByRole('button', { name: /create an account/i }));

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: 'Alex Rivera' },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Alex/i)).toBeInTheDocument();
    });

    // Load 15-habit starter template
    fireEvent.click(
      screen.getByRole('button', { name: /Load 15-Habit Starter Template/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Wake up on time')).toBeInTheDocument();
      expect(screen.getByText('Sleep on time')).toBeInTheDocument();
    });

    // Mark first habit complete
    fireEvent.click(screen.getByText('Wake up on time'));

    await waitFor(() => {
      expect(screen.getByText('1 / 15')).toBeInTheDocument();
    });
  });
});
