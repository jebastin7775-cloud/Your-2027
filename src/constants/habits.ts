import type { HabitCategory, HabitFrequency, JournalMood } from '../types';

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Health',
  'Fitness',
  'Learning',
  'Mindfulness',
  'Personal development',
];

export const HABIT_FREQUENCIES: { value: HabitFrequency; label: string; description: string }[] = [
  { value: 'daily', label: 'Every day', description: 'Tracks all 7 days of the week' },
  { value: 'weekdays', label: 'Weekdays', description: 'Monday through Friday' },
  { value: 'weekends', label: 'Weekends', description: 'Saturday and Sunday' },
  { value: 'custom', label: 'Custom days', description: 'Choose specific days' },
];

export interface StarterHabitTemplate {
  name: string;
  target: string;
  category: HabitCategory;
  frequency: HabitFrequency;
}

export const STARTER_HABIT_TEMPLATE: StarterHabitTemplate[] = [
  { name: 'Wake up on time', target: '04:00', category: 'Health', frequency: 'daily' },
  { name: 'Make bed', target: '04:05', category: 'Personal development', frequency: 'daily' },
  { name: 'Drink warm water', target: '1 glass', category: 'Health', frequency: 'daily' },
  { name: 'Exercise', target: '15 min', category: 'Fitness', frequency: 'daily' },
  { name: 'Meditation', target: '10 min', category: 'Mindfulness', frequency: 'daily' },
  { name: 'Hydration', target: '2 L', category: 'Health', frequency: 'daily' },
  { name: 'Study', target: '2 hr', category: 'Learning', frequency: 'daily' },
  { name: 'Read', target: '15 min', category: 'Learning', frequency: 'daily' },
  { name: 'Learn on new topic', target: '30 min', category: 'Learning', frequency: 'daily' },
  { name: 'Research paper', target: '2 hr', category: 'Learning', frequency: 'daily' },
  { name: 'NEET', target: '1.5 hr', category: 'Learning', frequency: 'daily' },
  { name: 'Business development', target: '1 hr', category: 'Personal development', frequency: 'daily' },
  { name: 'Screen time', target: '10 hr', category: 'Mindfulness', frequency: 'daily' },
  { name: 'Journal', target: '15 min', category: 'Mindfulness', frequency: 'daily' },
  { name: 'Sleep on time', target: '22:00', category: 'Health', frequency: 'daily' },
];

export const MOTIVATIONAL_MESSAGES: string[] = [
  'Small, gentle steps every day quietly build an extraordinary year.',
  'Consistency is a form of self-kindness. Show up softly today.',
  'You do not have to be perfect to make meaningful progress.',
  'Every check-in is a quiet promise kept to your future self.',
  'Bloom at your own pace—roots grow before flowers appear.',
  'A missed day is just a pause, never the end of your story.',
  'Protect your peace, honour your rhythm, and keep growing.',
  'Little rituals turn ordinary mornings into grounded days.',
  'Your 2027 is shaped by the quiet choices you make today.',
  'Celebrate the effort, not only the milestone.',
];

export const JOURNAL_PROMPTS: {
  key: 'happy' | 'accomplished' | 'improve' | 'grateful' | 'priority';
  label: string;
  placeholder: string;
}[] = [
  {
    key: 'happy',
    label: 'What made me happy today?',
    placeholder: 'A quiet moment, a warm drink, a conversation, or a small win...',
  },
  {
    key: 'accomplished',
    label: 'What did I accomplish today?',
    placeholder: 'Even the smallest task you finished counts...',
  },
  {
    key: 'improve',
    label: 'What can I improve tomorrow?',
    placeholder: 'A gentle adjustment for a calmer, more focused tomorrow...',
  },
  {
    key: 'grateful',
    label: 'What am I grateful for?',
    placeholder: 'Three simple things you appreciate right now...',
  },
  {
    key: 'priority',
    label: "What is tomorrow's priority?",
    placeholder: 'The one meaningful thing that will make tomorrow feel complete...',
  },
];

export const JOURNAL_MOODS: { value: JournalMood; label: string; emoji: string }[] = [
  { value: 'Peaceful', label: 'Peaceful', emoji: '🌸' },
  { value: 'Grateful', label: 'Grateful', emoji: '✨' },
  { value: 'Energized', label: 'Energized', emoji: '🌿' },
  { value: 'Reflective', label: 'Reflective', emoji: '🌙' },
  { value: 'Tired', label: 'Tired', emoji: '☁️' },
];
