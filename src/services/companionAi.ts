import type { CompanionStats } from '../types';

export const HABIT_COMPLETION_MESSAGES = [
  'Yayyy! One more step towards your goals!',
  "You're doing amazing! Keep going!",
  'Look at you being consistent!',
  'Another little victory! ♡',
  'So proud of you for showing up today!',
  'Tiny steps every day add up to magic ✨',
] as const;

export const ALL_DAILY_COMPLETE_MESSAGES = [
  "Every single habit done today! You're glowing! ✨♡",
  '100% today! Take a deep breath and celebrate yourself ♡',
  'All daily habits complete—your Growth Tree is beaming! 🌸',
] as const;

export function pickVariedMessage(
  pool: readonly string[],
  lastMessage?: string
): string {
  const candidates = pool.filter((m) => m !== lastMessage);
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function getContextualGreeting(params: {
  streak: number;
  weeklyCompleted: number;
  monthlyPercentage: number;
  daysSinceLastCheckIn: number | null;
}): string | null {
  const { streak, weeklyCompleted, monthlyPercentage, daysSinceLastCheckIn } =
    params;

  if (daysSinceLastCheckIn !== null && daysSinceLastCheckIn >= 3) {
    return "Welcome back! So happy to see you—let's take today one gentle step at a time ♡";
  }
  if (monthlyPercentage >= 80) {
    return `You've reached ${monthlyPercentage}% this month! Your dedication is blooming ♡`;
  }
  if (streak >= 3) {
    return `${streak}-day streak! Look at that gentle momentum you're building ✨`;
  }
  if (weeklyCompleted >= 7) {
    return `${weeklyCompleted} habits completed over the last 7 days—keep shining! ♡`;
  }
  return null;
}

export const QUICK_PROMPTS = [
  'Motivate me.',
  'Help me plan today.',
  "I don't feel productive.",
  'Give me a study motivation.',
  'Celebrate my achievement.',
] as const;

/**
 * Generates a grounded, personalised fallback response using only real user stats.
 */
export function buildFallbackReply(
  userMessage: string,
  stats: CompanionStats
): string {
  const q = userMessage.toLowerCase();
  const firstName = stats.displayName.split(' ')[0] || 'friend';

  if (q.includes('plan')) {
    if (stats.dailyTotal === 0) {
      return `Hi ${firstName}! You don't have any habits scheduled for today yet—try adding 1 or 2 gentle habits you'd love to check off first ♡`;
    }
    if (stats.pendingHabitNames.length === 0) {
      return `You've already completed all ${stats.dailyTotal} habits for today, ${firstName}! Take the rest of the day to rest and enjoy your progress ✨`;
    }
    const nextTwo = stats.pendingHabitNames.slice(0, 2).join(' and ');
    return `You've done ${stats.dailyCompleted} of ${stats.dailyTotal} today, ${firstName}. Let's start small with just ${nextTwo}—one tiny check-in at a time! ♡`;
  }

  if (q.includes('productive') || q.includes('tired') || q.includes('unmotivated')) {
    return `It's completely okay to have slower days, ${firstName}. You don't have to do everything at once—even one small habit today keeps your Growth Tree (${stats.growthStageName}) happy and growing ♡`;
  }

  if (q.includes('study')) {
    return `You've got this, ${firstName}! Set a cozy 15-minute timer, take a sip of water, and focus on just the first page or task. I'm right here cheering for you! ✨`;
  }

  if (q.includes('celebrate') || q.includes('achievement')) {
    if (stats.dailyCompleted === 0 && stats.streak === 0 && stats.growthPoints === 0) {
      return `Every big journey starts with showing up, ${firstName}! Check off your first habit today and we'll celebrate your very first sparkle together ♡`;
    }
    return `Let's celebrate, ${firstName}! You've completed ${stats.dailyCompleted}/${stats.dailyTotal} habits today, have a ${stats.streak}-day streak, and reached ${stats.growthStageName} (${stats.growthPoints} pts) on your Growth Tree! 🌸♡`;
  }

  if (q.includes('motivate') || q.includes('inspire')) {
    return stats.streak > 0
      ? `You're already on a ${stats.streak}-day streak, ${firstName}! Keep showing up gently for yourself—every little step helps you bloom ♡`
      : `Every little step helps you bloom, ${firstName}! Pick one tiny habit right now and give yourself credit for starting ✨`;
  }

  return `I'm cheering for you, ${firstName}! You're at ${stats.dailyCompleted}/${stats.dailyTotal} habits today (${stats.dailyPercentage}%), and your Growth Tree is in the ${stats.growthStageName} stage ♡`;
}

export async function askMochiCompanion(
  message: string,
  stats: CompanionStats
): Promise<{ reply: string; source: 'ai' | 'fallback' }> {
  const endpoint =
    (import.meta.env.VITE_COMPANION_API_URL as string | undefined) ||
    '/api/companion';

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, stats }),
    });
    if (res.ok) {
      const data = (await res.json()) as { reply?: string };
      if (data.reply && data.reply.trim()) {
        return { reply: data.reply.trim(), source: 'ai' };
      }
    }
  } catch {
    // Fallback gracefully when backend AI service is unavailable
  }

  return {
    reply: buildFallbackReply(message, stats),
    source: 'fallback',
  };
}
