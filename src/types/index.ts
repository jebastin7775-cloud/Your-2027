export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Mindfulness'
  | 'Personal development';

export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export interface Habit {
  id: string;
  userId: string;
  name: string;
  target: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays?: number[]; // 0 = Sunday, 6 = Saturday
  createdAt: string;
  archived?: boolean;
}

export interface DailyCheckIn {
  date: string; // YYYY-MM-DD
  completedHabitIds: string[];
  updatedAt: string;
}

export type JournalMood =
  | 'Peaceful'
  | 'Grateful'
  | 'Energized'
  | 'Reflective'
  | 'Tired';

export interface JournalPrompts {
  happy: string;
  accomplished: string;
  improve: string;
  grateful: string;
  priority: string;
}

export interface JournalEntry {
  id: string; // YYYY-MM-DD
  userId: string;
  date: string; // YYYY-MM-DD
  mood?: JournalMood;
  prompts: JournalPrompts;
  notes: string;
  updatedAt: string;
}

export interface MonthlyReflection {
  monthKey: string; // YYYY-MM
  userId: string;
  reflection: string;
  highlight: string;
  updatedAt: string;
}

export type ThemeId =
  | 'blush-lavender'
  | 'sage-cream'
  | 'rosewater'
  | 'dusk-plum';

export interface GrowthTreeSnapshot {
  stage: number;
  totalPoints: number;
  updatedAt: string;
}

export interface CompanionEvent {
  id: string;
  type: 'habit_completed' | 'all_daily_completed';
  habitName: string;
  completedToday: number;
  totalToday: number;
  streak: number;
}

export interface CompanionStats {
  displayName: string;
  dailyCompleted: number;
  dailyTotal: number;
  dailyPercentage: number;
  pendingHabitNames: string[];
  streak: number;
  weeklyCompleted: number;
  monthlyPercentage: number;
  growthStageName: string;
  growthPoints: number;
}

export interface UserSettings {
  theme: ThemeId;
  remindersEnabled: boolean;
  reminderTime: string; // HH:mm
  onboarded: boolean;
  yearEndReflection?: string;
  growthTree?: GrowthTreeSnapshot;
  companionMuted?: boolean;
}

export interface AppUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  isLocalDemo?: boolean;
}
