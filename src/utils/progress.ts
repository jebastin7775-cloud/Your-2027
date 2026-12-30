import type { DailyCheckIn, Habit, JournalEntry } from '../types';
import {
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
  getDaysInMonth,
  getLastNDays,
  getShortWeekday,
  parseDateKey,
  shiftDateKey,
} from './dates';

export type CheckInMap = Record<string, DailyCheckIn>;

export function isHabitScheduledOnDate(habit: Habit, dateKey: string): boolean {
  if (habit.archived) return false;
  const day = parseDateKey(dateKey).getDay(); // 0 = Sun, 6 = Sat
  switch (habit.frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return day >= 1 && day <= 5;
    case 'weekends':
      return day === 0 || day === 6;
    case 'custom':
      return Array.isArray(habit.customDays) && habit.customDays.includes(day);
    default:
      return true;
  }
}

export interface DailyProgressSummary {
  date: string;
  completed: number;
  total: number;
  percentage: number;
  completedHabits: Habit[];
  pendingHabits: Habit[];
}

export function calculateDailyProgress(
  habits: Habit[],
  checkInMap: CheckInMap,
  dateKey: string
): DailyProgressSummary {
  const scheduled = habits.filter((h) => isHabitScheduledOnDate(h, dateKey));
  const completedIds = new Set(checkInMap[dateKey]?.completedHabitIds ?? []);
  const completedHabits = scheduled.filter((h) => completedIds.has(h.id));
  const pendingHabits = scheduled.filter((h) => !completedIds.has(h.id));
  const total = scheduled.length;
  const completed = completedHabits.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    date: dateKey,
    completed,
    total,
    percentage,
    completedHabits,
    pendingHabits,
  };
}

/**
 * Counts consecutive days ending on `referenceDateKey` (or yesterday if today has 0 check-ins yet)
 * where the user completed at least one scheduled habit.
 */
export function calculateCurrentStreak(
  habits: Habit[],
  checkInMap: CheckInMap,
  referenceDateKey: string
): number {
  if (habits.length === 0) return 0;

  let cursor = referenceDateKey;
  const todaySummary = calculateDailyProgress(habits, checkInMap, cursor);
  if (todaySummary.completed === 0) {
    cursor = shiftDateKey(cursor, -1);
  }

  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const summary = calculateDailyProgress(habits, checkInMap, cursor);
    if (summary.total === 0) {
      cursor = shiftDateKey(cursor, -1);
      continue;
    }
    if (summary.completed > 0) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function calculateLongestStreak(
  habits: Habit[],
  checkInMap: CheckInMap,
  year: number
): number {
  if (habits.length === 0) return 0;
  let longest = 0;
  let current = 0;

  for (let m = 0; m < 12; m++) {
    const days = getDaysInMonth(year, m);
    for (const day of days) {
      const summary = calculateDailyProgress(habits, checkInMap, day);
      if (summary.total === 0) continue;
      if (summary.completed > 0) {
        current++;
        if (current > longest) longest = current;
      } else {
        current = 0;
      }
    }
  }
  return longest;
}

export interface WeeklyDayPoint {
  date: string;
  label: string;
  completed: number;
  total: number;
  percentage: number;
}

export function calculateWeeklyProgress(
  habits: Habit[],
  checkInMap: CheckInMap,
  referenceDateKey: string
): WeeklyDayPoint[] {
  return getLastNDays(referenceDateKey, 7).map((date) => {
    const summary = calculateDailyProgress(habits, checkInMap, date);
    return {
      date,
      label: getShortWeekday(date),
      completed: summary.completed,
      total: summary.total,
      percentage: summary.percentage,
    };
  });
}

export interface HabitMonthlyStat {
  habit: Habit;
  completedDays: number;
  scheduledDays: number;
  percentage: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface MonthlyStats {
  monthKey: string;
  monthName: string;
  percentage: number;
  totalCheckIns: number;
  possibleCheckIns: number;
  dailyHeatmap: { date: string; dayNumber: number; percentage: number; completed: number; total: number }[];
  habitStats: HabitMonthlyStat[];
  mostConsistentHabit: HabitMonthlyStat | null;
  weeklyBreakdown: { weekLabel: string; percentage: number; completed: number; total: number }[];
  achievements: AchievementBadge[];
}

export function calculateMonthlyStats(
  habits: Habit[],
  checkInMap: CheckInMap,
  year: number,
  monthIndex: number
): MonthlyStats {
  const days = getDaysInMonth(year, monthIndex);
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

  let totalCheckIns = 0;
  let possibleCheckIns = 0;
  let perfectDays = 0;
  let activeDays = 0;

  const dailyHeatmap = days.map((date, idx) => {
    const summary = calculateDailyProgress(habits, checkInMap, date);
    totalCheckIns += summary.completed;
    possibleCheckIns += summary.total;
    if (summary.total > 0 && summary.completed === summary.total) perfectDays++;
    if (summary.completed > 0) activeDays++;
    return {
      date,
      dayNumber: idx + 1,
      percentage: summary.percentage,
      completed: summary.completed,
      total: summary.total,
    };
  });

  const habitStats: HabitMonthlyStat[] = habits
    .filter((h) => !h.archived)
    .map((habit) => {
      let scheduledDays = 0;
      let completedDays = 0;
      for (const date of days) {
        if (isHabitScheduledOnDate(habit, date)) {
          scheduledDays++;
          if (checkInMap[date]?.completedHabitIds.includes(habit.id)) {
            completedDays++;
          }
        }
      }
      const percentage =
        scheduledDays === 0 ? 0 : Math.round((completedDays / scheduledDays) * 100);
      return { habit, completedDays, scheduledDays, percentage };
    })
    .sort((a, b) => b.percentage - a.percentage || b.completedDays - a.completedDays);

  const mostConsistentHabit =
    habitStats.length > 0 && habitStats[0].completedDays > 0 ? habitStats[0] : null;

  // Group into weeks (days 1-7, 8-14, 15-21, 22-end)
  const weekRanges = [
    { label: 'Week 1', slice: dailyHeatmap.slice(0, 7) },
    { label: 'Week 2', slice: dailyHeatmap.slice(7, 14) },
    { label: 'Week 3', slice: dailyHeatmap.slice(14, 21) },
    { label: 'Week 4', slice: dailyHeatmap.slice(21) },
  ];

  const weeklyBreakdown = weekRanges
    .filter((w) => w.slice.length > 0)
    .map((w) => {
      const completed = w.slice.reduce((sum, d) => sum + d.completed, 0);
      const total = w.slice.reduce((sum, d) => sum + d.total, 0);
      const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
      return { weekLabel: w.label, percentage, completed, total };
    });

  const percentage =
    possibleCheckIns === 0 ? 0 : Math.round((totalCheckIns / possibleCheckIns) * 100);

  const achievements: AchievementBadge[] = [
    {
      id: 'first-bloom',
      title: 'First Bloom',
      description: 'Complete at least 1 habit this month',
      unlocked: totalCheckIns >= 1,
    },
    {
      id: 'steady-week',
      title: 'Steady Rhythm',
      description: 'Log check-ins on 7 or more days',
      unlocked: activeDays >= 7,
    },
    {
      id: 'perfect-day',
      title: 'Golden Day',
      description: 'Reach 100% completion on a day',
      unlocked: perfectDays >= 1,
    },
    {
      id: 'fifty-steps',
      title: 'Fifty Petals',
      description: 'Complete 50+ habit check-ins in the month',
      unlocked: totalCheckIns >= 50,
    },
  ];

  return {
    monthKey,
    monthName: MONTH_NAMES[monthIndex],
    percentage,
    totalCheckIns,
    possibleCheckIns,
    dailyHeatmap,
    habitStats,
    mostConsistentHabit,
    weeklyBreakdown,
    achievements,
  };
}

export interface YearlyStats {
  year: number;
  overallPercentage: number;
  totalCheckIns: number;
  possibleCheckIns: number;
  monthlyComparison: { monthIndex: number; label: string; percentage: number; checkIns: number }[];
  habitConsistency: HabitMonthlyStat[];
  longestStreak: number;
  totalJournalEntries: number;
  milestones: AchievementBadge[];
  yearHeatmap: { date: string; percentage: number }[];
}

export function calculateYearlyStats(
  habits: Habit[],
  checkInMap: CheckInMap,
  journalEntries: JournalEntry[],
  year: number
): YearlyStats {
  let totalCheckIns = 0;
  let possibleCheckIns = 0;
  const yearHeatmap: { date: string; percentage: number }[] = [];

  const monthlyComparison = MONTH_SHORT_NAMES.map((label, monthIndex) => {
    const mStats = calculateMonthlyStats(habits, checkInMap, year, monthIndex);
    totalCheckIns += mStats.totalCheckIns;
    possibleCheckIns += mStats.possibleCheckIns;
    for (const d of mStats.dailyHeatmap) {
      yearHeatmap.push({ date: d.date, percentage: d.percentage });
    }
    return {
      monthIndex,
      label,
      percentage: mStats.percentage,
      checkIns: mStats.totalCheckIns,
    };
  });

  const habitConsistency: HabitMonthlyStat[] = habits
    .filter((h) => !h.archived)
    .map((habit) => {
      let scheduledDays = 0;
      let completedDays = 0;
      for (const item of yearHeatmap) {
        if (isHabitScheduledOnDate(habit, item.date)) {
          scheduledDays++;
          if (checkInMap[item.date]?.completedHabitIds.includes(habit.id)) {
            completedDays++;
          }
        }
      }
      const percentage =
        scheduledDays === 0 ? 0 : Math.round((completedDays / scheduledDays) * 100);
      return { habit, completedDays, scheduledDays, percentage };
    })
    .sort((a, b) => b.percentage - a.percentage || b.completedDays - a.completedDays);

  const longestStreak = calculateLongestStreak(habits, checkInMap, year);
  const overallPercentage =
    possibleCheckIns === 0 ? 0 : Math.round((totalCheckIns / possibleCheckIns) * 100);

  const yearJournals = journalEntries.filter((j) => j.date.startsWith(`${year}-`));

  const milestones: AchievementBadge[] = [
    {
      id: 'first-seed',
      title: 'Planted the Seed',
      description: 'Complete your first 10 check-ins in 2027',
      unlocked: totalCheckIns >= 10,
    },
    {
      id: 'century-club',
      title: '100 Check-ins',
      description: 'Log 100 total habit completions in 2027',
      unlocked: totalCheckIns >= 100,
    },
    {
      id: 'streak-14',
      title: 'Fortnight Flow',
      description: 'Maintain a 14-day streak',
      unlocked: longestStreak >= 14,
    },
    {
      id: 'streak-30',
      title: 'Moon Cycle',
      description: 'Maintain a 30-day streak',
      unlocked: longestStreak >= 30,
    },
    {
      id: 'journal-keeper',
      title: 'Quiet Chronicler',
      description: 'Write 10 journal reflections in 2027',
      unlocked: yearJournals.length >= 10,
    },
    {
      id: 'halfway-bloom',
      title: '500 Check-ins',
      description: 'Reach 500 habit completions across 2027',
      unlocked: totalCheckIns >= 500,
    },
  ];

  return {
    year,
    overallPercentage,
    totalCheckIns,
    possibleCheckIns,
    monthlyComparison,
    habitConsistency,
    longestStreak,
    totalJournalEntries: yearJournals.length,
    milestones,
    yearHeatmap,
  };
}

export interface GrowthStageDefinition {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  name:
    | 'Seed'
    | 'Sprout'
    | 'Young Tree'
    | 'Growing Tree'
    | 'Blooming Tree'
    | 'Full Bloom';
  subtitle: string;
  minPoints: number;
}

export const GROWTH_STAGES: readonly GrowthStageDefinition[] = [
  {
    stage: 1,
    name: 'Seed',
    subtitle: 'Starting the journey',
    minPoints: 0,
  },
  {
    stage: 2,
    name: 'Sprout',
    subtitle: 'First few completed habits',
    minPoints: 10,
  },
  {
    stage: 3,
    name: 'Young Tree',
    subtitle: 'Building consistency',
    minPoints: 35,
  },
  {
    stage: 4,
    name: 'Growing Tree',
    subtitle: 'Maintaining good habits',
    minPoints: 85,
  },
  {
    stage: 5,
    name: 'Blooming Tree',
    subtitle: 'Strong consistency',
    minPoints: 180,
  },
  {
    stage: 6,
    name: 'Full Bloom',
    subtitle: 'Excellent long-term consistency',
    minPoints: 320,
  },
] as const;

export interface GrowthTreeProgress {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  stageName: GrowthStageDefinition['name'];
  stageSubtitle: string;
  totalPoints: number;
  totalCompletedHabits: number;
  activeDays: number;
  nextStageName: GrowthStageDefinition['name'] | null;
  nextStagePoints: number | null;
  pointsToNextStage: number;
  progressToNextStage: number;
  isPausedToday: boolean;
}

/**
 * Calculates Growth Tree stage and points from actual stored habit-completion data.
 * Missing a day pauses growth (earns 0 points) rather than reducing points or resetting the tree.
 */
export function calculateGrowthTreeProgress(
  habits: Habit[],
  checkInMap: CheckInMap,
  referenceDateKey: string
): GrowthTreeProgress {
  const habitIds = new Set(habits.map((h) => h.id));
  let totalPoints = 0;
  let totalCompletedHabits = 0;
  let activeDays = 0;

  for (const [dateKey, entry] of Object.entries(checkInMap)) {
    const validCompleted = entry.completedHabitIds.filter((id) =>
      habitIds.has(id)
    );
    const count = validCompleted.length;
    if (count <= 0) continue;

    activeDays += 1;
    totalCompletedHabits += count;

    // 5 pts per completed habit + 3 pts daily consistency bonus
    totalPoints += count * 5 + 3;

    // +5 full-day bloom bonus when all scheduled habits for that date are completed
    const scheduledCount = habits.filter((h) =>
      isHabitScheduledOnDate(h, dateKey)
    ).length;
    if (scheduledCount > 0 && count >= scheduledCount) {
      totalPoints += 5;
    }
  }

  let currentIndex = 0;
  for (let i = GROWTH_STAGES.length - 1; i >= 0; i--) {
    if (totalPoints >= GROWTH_STAGES[i].minPoints) {
      currentIndex = i;
      break;
    }
  }

  const currentStage = GROWTH_STAGES[currentIndex];
  const nextStage =
    currentIndex < GROWTH_STAGES.length - 1
      ? GROWTH_STAGES[currentIndex + 1]
      : null;

  let progressToNextStage = 100;
  let pointsToNextStage = 0;
  if (nextStage) {
    const span = nextStage.minPoints - currentStage.minPoints;
    const gainedInStage = totalPoints - currentStage.minPoints;
    progressToNextStage = Math.min(
      100,
      Math.max(0, Math.round((gainedInStage / span) * 100))
    );
    pointsToNextStage = Math.max(0, nextStage.minPoints - totalPoints);
  }

  const todaySummary = calculateDailyProgress(
    habits,
    checkInMap,
    referenceDateKey
  );
  const isPausedToday =
    totalCompletedHabits > 0 &&
    todaySummary.total > 0 &&
    todaySummary.completed === 0;

  return {
    stage: currentStage.stage,
    stageName: currentStage.name,
    stageSubtitle: currentStage.subtitle,
    totalPoints,
    totalCompletedHabits,
    activeDays,
    nextStageName: nextStage ? nextStage.name : null,
    nextStagePoints: nextStage ? nextStage.minPoints : null,
    pointsToNextStage,
    progressToNextStage,
    isPausedToday,
  };
}
