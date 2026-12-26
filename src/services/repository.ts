import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  DailyCheckIn,
  Habit,
  JournalEntry,
  MonthlyReflection,
  UserSettings,
} from '../types';
import { db, isFirebaseConfigured } from './firebase';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'blush-lavender',
  remindersEnabled: false,
  reminderTime: '20:00',
  onboarded: false,
};

export interface DataRepository {
  getHabits(userId: string): Promise<Habit[]>;
  saveHabit(userId: string, habit: Habit): Promise<void>;
  deleteHabit(userId: string, habitId: string): Promise<void>;
  seedHabits(userId: string, habits: Habit[]): Promise<void>;

  getCheckIns(userId: string): Promise<Record<string, DailyCheckIn>>;
  saveCheckIn(userId: string, checkIn: DailyCheckIn): Promise<void>;

  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  saveJournalEntry(userId: string, entry: JournalEntry): Promise<void>;
  deleteJournalEntry(userId: string, entryId: string): Promise<void>;

  getMonthlyReflections(userId: string): Promise<Record<string, MonthlyReflection>>;
  saveMonthlyReflection(userId: string, reflection: MonthlyReflection): Promise<void>;

  getSettings(userId: string): Promise<UserSettings>;
  saveSettings(userId: string, settings: UserSettings): Promise<void>;
}

class FirestoreRepository implements DataRepository {
  private get firestore() {
    if (!db) throw new Error('Firestore is not initialized.');
    return db;
  }

  async getHabits(userId: string): Promise<Habit[]> {
    const snap = await getDocs(collection(this.firestore, 'users', userId, 'habits'));
    return snap.docs.map((d) => d.data() as Habit);
  }

  async saveHabit(userId: string, habit: Habit): Promise<void> {
    await setDoc(doc(this.firestore, 'users', userId, 'habits', habit.id), habit);
  }

  async deleteHabit(userId: string, habitId: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'users', userId, 'habits', habitId));
  }

  async seedHabits(userId: string, habits: Habit[]): Promise<void> {
    const batch = writeBatch(this.firestore);
    for (const habit of habits) {
      const ref = doc(this.firestore, 'users', userId, 'habits', habit.id);
      batch.set(ref, habit);
    }
    await batch.commit();
  }

  async getCheckIns(userId: string): Promise<Record<string, DailyCheckIn>> {
    const snap = await getDocs(collection(this.firestore, 'users', userId, 'checkins'));
    const result: Record<string, DailyCheckIn> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as DailyCheckIn;
      result[data.date] = data;
    });
    return result;
  }

  async saveCheckIn(userId: string, checkIn: DailyCheckIn): Promise<void> {
    await setDoc(doc(this.firestore, 'users', userId, 'checkins', checkIn.date), checkIn);
  }

  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    const snap = await getDocs(collection(this.firestore, 'users', userId, 'journal'));
    return snap.docs
      .map((d) => d.data() as JournalEntry)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  async saveJournalEntry(userId: string, entry: JournalEntry): Promise<void> {
    await setDoc(doc(this.firestore, 'users', userId, 'journal', entry.id), entry);
  }

  async deleteJournalEntry(userId: string, entryId: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'users', userId, 'journal', entryId));
  }

  async getMonthlyReflections(userId: string): Promise<Record<string, MonthlyReflection>> {
    const snap = await getDocs(
      collection(this.firestore, 'users', userId, 'monthlyReflections')
    );
    const result: Record<string, MonthlyReflection> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as MonthlyReflection;
      result[data.monthKey] = data;
    });
    return result;
  }

  async saveMonthlyReflection(
    userId: string,
    reflection: MonthlyReflection
  ): Promise<void> {
    await setDoc(
      doc(this.firestore, 'users', userId, 'monthlyReflections', reflection.monthKey),
      reflection
    );
  }

  async getSettings(userId: string): Promise<UserSettings> {
    const snap = await getDoc(doc(this.firestore, 'users', userId, 'meta', 'settings'));
    if (!snap.exists()) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<UserSettings>) };
  }

  async saveSettings(userId: string, settings: UserSettings): Promise<void> {
    await setDoc(doc(this.firestore, 'users', userId, 'meta', 'settings'), settings);
  }
}

export class LocalStorageRepository implements DataRepository {
  private key(userId: string, slice: string): string {
    return `your2027:${userId}:${slice}`;
  }

  private readJson<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private writeJson<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  async getHabits(userId: string): Promise<Habit[]> {
    return this.readJson<Habit[]>(this.key(userId, 'habits'), []);
  }

  async saveHabit(userId: string, habit: Habit): Promise<void> {
    const list = await this.getHabits(userId);
    const idx = list.findIndex((h) => h.id === habit.id);
    if (idx >= 0) list[idx] = habit;
    else list.push(habit);
    this.writeJson(this.key(userId, 'habits'), list);
  }

  async deleteHabit(userId: string, habitId: string): Promise<void> {
    const list = await this.getHabits(userId);
    this.writeJson(
      this.key(userId, 'habits'),
      list.filter((h) => h.id !== habitId)
    );
  }

  async seedHabits(userId: string, habits: Habit[]): Promise<void> {
    const existing = await this.getHabits(userId);
    const merged = [...existing, ...habits];
    this.writeJson(this.key(userId, 'habits'), merged);
  }

  async getCheckIns(userId: string): Promise<Record<string, DailyCheckIn>> {
    return this.readJson<Record<string, DailyCheckIn>>(
      this.key(userId, 'checkins'),
      {}
    );
  }

  async saveCheckIn(userId: string, checkIn: DailyCheckIn): Promise<void> {
    const map = await this.getCheckIns(userId);
    map[checkIn.date] = checkIn;
    this.writeJson(this.key(userId, 'checkins'), map);
  }

  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return this.readJson<JournalEntry[]>(this.key(userId, 'journal'), []).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }

  async saveJournalEntry(userId: string, entry: JournalEntry): Promise<void> {
    const list = await this.getJournalEntries(userId);
    const idx = list.findIndex((e) => e.id === entry.id);
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    this.writeJson(this.key(userId, 'journal'), list);
  }

  async deleteJournalEntry(userId: string, entryId: string): Promise<void> {
    const list = await this.getJournalEntries(userId);
    this.writeJson(
      this.key(userId, 'journal'),
      list.filter((e) => e.id !== entryId)
    );
  }

  async getMonthlyReflections(userId: string): Promise<Record<string, MonthlyReflection>> {
    return this.readJson<Record<string, MonthlyReflection>>(
      this.key(userId, 'monthlyReflections'),
      {}
    );
  }

  async saveMonthlyReflection(
    userId: string,
    reflection: MonthlyReflection
  ): Promise<void> {
    const map = await this.getMonthlyReflections(userId);
    map[reflection.monthKey] = reflection;
    this.writeJson(this.key(userId, 'monthlyReflections'), map);
  }

  async getSettings(userId: string): Promise<UserSettings> {
    const saved = this.readJson<Partial<UserSettings>>(
      this.key(userId, 'settings'),
      {}
    );
    return { ...DEFAULT_SETTINGS, ...saved };
  }

  async saveSettings(userId: string, settings: UserSettings): Promise<void> {
    this.writeJson(this.key(userId, 'settings'), settings);
  }
}

export const repository: DataRepository = isFirebaseConfigured
  ? new FirestoreRepository()
  : new LocalStorageRepository();
