import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STARTER_HABIT_TEMPLATE } from '../constants/habits';
import { DEFAULT_SETTINGS, repository } from '../services/repository';
import { getTodayKey } from '../utils/dates';
import {
  calculateCurrentStreak,
  calculateDailyProgress,
  calculateGrowthTreeProgress,
} from '../utils/progress';
import type {
  CompanionEvent,
  DailyCheckIn,
  Habit,
  JournalEntry,
  MonthlyReflection,
  UserSettings,
} from '../types';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

interface DataContextValue {
  habits: Habit[];
  checkIns: Record<string, DailyCheckIn>;
  journalEntries: JournalEntry[];
  monthlyReflections: Record<string, MonthlyReflection>;
  settings: UserSettings;
  loading: boolean;
  error: string | null;
  latestCompanionEvent: CompanionEvent | null;
  clearError: () => void;
  addHabit: (
    input: Omit<Habit, 'id' | 'userId' | 'createdAt'>
  ) => Promise<void>;
  updateHabit: (habit: Habit) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;
  loadStarterTemplate: () => Promise<void>;
  toggleCheckIn: (habitId: string, dateKey: string) => Promise<void>;
  saveJournalEntry: (
    entry: Omit<JournalEntry, 'userId' | 'updatedAt'>
  ) => Promise<void>;
  deleteJournalEntry: (entryId: string) => Promise<void>;
  saveMonthlyReflection: (
    monthKey: string,
    reflection: string,
    highlight: string
  ) => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { setThemeId } = useTheme();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [checkIns, setCheckIns] = useState<Record<string, DailyCheckIn>>({});
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [monthlyReflections, setMonthlyReflections] = useState<
    Record<string, MonthlyReflection>
  >({});
  const [settings, setSettings] = useState<UserSettings>({ ...DEFAULT_SETTINGS });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [latestCompanionEvent, setLatestCompanionEvent] =
    useState<CompanionEvent | null>(null);

  const loadAll = useCallback(async (uid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [h, c, j, m, s] = await Promise.all([
        repository.getHabits(uid),
        repository.getCheckIns(uid),
        repository.getJournalEntries(uid),
        repository.getMonthlyReflections(uid),
        repository.getSettings(uid),
      ]);
      setHabits(h.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
      setCheckIns(c);
      setJournalEntries(j);
      setMonthlyReflections(m);
      setSettings(s);
      if (s.theme) {
        setThemeId(s.theme);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your data.');
    } finally {
      setLoading(false);
    }
  }, [setThemeId]);

  useEffect(() => {
    if (user) {
      void loadAll(user.uid);
    } else {
      // Clear all user-specific state on sign out
      setHabits([]);
      setCheckIns({});
      setJournalEntries([]);
      setMonthlyReflections({});
      setSettings({ ...DEFAULT_SETTINGS });
      setError(null);
    }
  }, [user, loadAll]);

  const addHabit = async (input: Omit<Habit, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    const habit: Habit = {
      ...input,
      id: crypto.randomUUID(),
      userId: user.uid,
      createdAt: new Date().toISOString(),
    };
    setHabits((prev) => [...prev, habit]);
    try {
      await repository.saveHabit(user.uid, habit);
    } catch (err) {
      setHabits((prev) => prev.filter((h) => h.id !== habit.id));
      setError(err instanceof Error ? err.message : 'Could not save habit.');
      throw err;
    }
  };

  const updateHabit = async (habit: Habit) => {
    if (!user) return;
    const prevSnapshot = habits;
    setHabits((prev) => prev.map((h) => (h.id === habit.id ? habit : h)));
    try {
      await repository.saveHabit(user.uid, habit);
    } catch (err) {
      setHabits(prevSnapshot);
      setError(err instanceof Error ? err.message : 'Could not update habit.');
      throw err;
    }
  };

  const deleteHabit = async (habitId: string) => {
    if (!user) return;
    const prevSnapshot = habits;
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    try {
      await repository.deleteHabit(user.uid, habitId);
    } catch (err) {
      setHabits(prevSnapshot);
      setError(err instanceof Error ? err.message : 'Could not delete habit.');
      throw err;
    }
  };

  const loadStarterTemplate = async () => {
    if (!user) return;
    const now = Date.now();
    const newHabits: Habit[] = STARTER_HABIT_TEMPLATE.map((tpl, idx) => ({
      id: crypto.randomUUID(),
      userId: user.uid,
      name: tpl.name,
      target: tpl.target,
      category: tpl.category,
      frequency: tpl.frequency,
      createdAt: new Date(now + idx).toISOString(),
    }));
    setHabits((prev) => [...prev, ...newHabits]);
    try {
      await repository.seedHabits(user.uid, newHabits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load template.');
      throw err;
    }
  };

  const toggleCheckIn = async (habitId: string, dateKey: string) => {
    if (!user) return;
    const current = checkIns[dateKey] ?? {
      date: dateKey,
      completedHabitIds: [],
      updatedAt: new Date().toISOString(),
    };
    const exists = current.completedHabitIds.includes(habitId);
    const updatedIds = exists
      ? current.completedHabitIds.filter((id) => id !== habitId)
      : [...current.completedHabitIds, habitId];

    const nextCheckIn: DailyCheckIn = {
      date: dateKey,
      completedHabitIds: updatedIds,
      updatedAt: new Date().toISOString(),
    };

    const nextCheckIns = { ...checkIns, [dateKey]: nextCheckIn };
    setCheckIns(nextCheckIns);
    try {
      await repository.saveCheckIn(user.uid, nextCheckIn);
      const growth = calculateGrowthTreeProgress(
        habits,
        nextCheckIns,
        getTodayKey()
      );
      const nextSettings: UserSettings = {
        ...settings,
        growthTree: {
          stage: growth.stage,
          totalPoints: growth.totalPoints,
          updatedAt: new Date().toISOString(),
        },
      };
      setSettings(nextSettings);
      await repository.saveSettings(user.uid, nextSettings);

      if (!exists) {
        const daily = calculateDailyProgress(habits, nextCheckIns, dateKey);
        const streak = calculateCurrentStreak(
          habits,
          nextCheckIns,
          getTodayKey()
        );
        const habitName =
          habits.find((h) => h.id === habitId)?.name ?? 'Habit';
        setLatestCompanionEvent({
          id: `${dateKey}:${habitId}:${Date.now()}`,
          type:
            daily.total > 0 && daily.percentage === 100
              ? 'all_daily_completed'
              : 'habit_completed',
          habitName,
          completedToday: daily.completed,
          totalToday: daily.total,
          streak,
        });
      }
    } catch (err) {
      setCheckIns((prev) => ({ ...prev, [dateKey]: current }));
      setError(err instanceof Error ? err.message : 'Could not save check-in.');
      throw err;
    }
  };

  const saveJournalEntry = async (
    entryInput: Omit<JournalEntry, 'userId' | 'updatedAt'>
  ) => {
    if (!user) return;
    const entry: JournalEntry = {
      ...entryInput,
      userId: user.uid,
      updatedAt: new Date().toISOString(),
    };
    setJournalEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = entry;
        return copy;
      }
      return [entry, ...prev].sort((a, b) => b.date.localeCompare(a.date));
    });
    try {
      await repository.saveJournalEntry(user.uid, entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save journal entry.');
      throw err;
    }
  };

  const deleteJournalEntry = async (entryId: string) => {
    if (!user) return;
    const prevSnapshot = journalEntries;
    setJournalEntries((prev) => prev.filter((e) => e.id !== entryId));
    try {
      await repository.deleteJournalEntry(user.uid, entryId);
    } catch (err) {
      setJournalEntries(prevSnapshot);
      setError(err instanceof Error ? err.message : 'Could not delete journal entry.');
      throw err;
    }
  };

  const saveMonthlyReflection = async (
    monthKey: string,
    reflection: string,
    highlight: string
  ) => {
    if (!user) return;
    const item: MonthlyReflection = {
      monthKey,
      userId: user.uid,
      reflection,
      highlight,
      updatedAt: new Date().toISOString(),
    };
    setMonthlyReflections((prev) => ({ ...prev, [monthKey]: item }));
    try {
      await repository.saveMonthlyReflection(user.uid, item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reflection.');
      throw err;
    }
  };

  const updateSettings = async (partial: Partial<UserSettings>) => {
    if (!user) return;
    const next = { ...settings, ...partial };
    setSettings(next);
    if (partial.theme) {
      setThemeId(partial.theme);
    }
    try {
      await repository.saveSettings(user.uid, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
      throw err;
    }
  };

  return (
    <DataContext.Provider
      value={{
        habits,
        checkIns,
        journalEntries,
        monthlyReflections,
        settings,
        loading,
        error,
        latestCompanionEvent,
        clearError: () => setError(null),
        addHabit,
        updateHabit,
        deleteHabit,
        loadStarterTemplate,
        toggleCheckIn,
        saveJournalEntry,
        deleteJournalEntry,
        saveMonthlyReflection,
        updateSettings,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
