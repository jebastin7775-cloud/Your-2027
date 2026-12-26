import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_HABIT_TEMPLATE } from '../constants/habits';
import { LocalStorageRepository } from '../services/repository';
import { validateEmail, validateHabitInput, validatePassword } from '../utils/validation';

describe('User data isolation and validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('isolates habits, check-ins, and journal entries between users', async () => {
    const repo = new LocalStorageRepository();

    await repo.saveHabit('user-a', {
      id: 'h1',
      userId: 'user-a',
      name: 'User A Habit',
      target: '10 min',
      category: 'Health',
      frequency: 'daily',
      createdAt: '2027-01-01T00:00:00Z',
    });

    await repo.saveJournalEntry('user-a', {
      id: '2027-01-01',
      userId: 'user-a',
      date: '2027-01-01',
      prompts: {
        happy: 'Private note',
        accomplished: '',
        improve: '',
        grateful: '',
        priority: '',
      },
      notes: 'Secret',
      updatedAt: '2027-01-01T00:00:00Z',
    });

    const userAHabits = await repo.getHabits('user-a');
    const userBHabits = await repo.getHabits('user-b');
    const userBJournals = await repo.getJournalEntries('user-b');

    expect(userAHabits).toHaveLength(1);
    expect(userBHabits).toHaveLength(0);
    expect(userBJournals).toHaveLength(0);
  });

  it('validates habit, email, and password inputs', () => {
    expect(
      validateHabitInput({
        name: '',
        target: '15 min',
        category: 'Health',
        frequency: 'daily',
      })
    ).toBeTruthy();

    expect(
      validateHabitInput({
        name: 'Read',
        target: '15 min',
        category: 'Learning',
        frequency: 'custom',
        customDays: [],
      })
    ).toBeTruthy();

    expect(
      validateHabitInput({
        name: 'Read',
        target: '15 min',
        category: 'Learning',
        frequency: 'daily',
      })
    ).toBeNull();

    expect(validateEmail('bad-email')).toBeTruthy();
    expect(validateEmail('user@example.com')).toBeNull();
    expect(validatePassword('123')).toBeTruthy();
    expect(validatePassword('123456')).toBeNull();
  });

  it('provides the 15 starter template habits', () => {
    expect(STARTER_HABIT_TEMPLATE).toHaveLength(15);
    expect(STARTER_HABIT_TEMPLATE[0]).toMatchObject({
      name: 'Wake up on time',
      target: '04:00',
    });
    expect(STARTER_HABIT_TEMPLATE[14]).toMatchObject({
      name: 'Sleep on time',
      target: '22:00',
    });
  });
});
