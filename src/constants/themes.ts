import type { ThemeId } from '../types';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  swatches: string[];
  vars: Record<string, string>;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  'blush-lavender': {
    id: 'blush-lavender',
    name: 'Blush & Lavender',
    description: 'Soft lavender, pastel pink, warm cream, and deep plum',
    swatches: ['#EFE8F6', '#F8DCE8', '#FCF8F4', '#3B223C'],
    vars: {
      '--bg-cream': '#FCF8F4',
      '--bg-surface': '#FFFFFF',
      '--bg-lavender': '#EFE8F6',
      '--bg-blush': '#FBEAF0',
      '--bg-pastel-pink': '#F8DCE8',
      '--accent-primary': '#9B6B9E',
      '--accent-secondary': '#D88BA7',
      '--accent-soft': '#E6D6F2',
      '--text-plum': '#3B223C',
      '--text-muted': '#765D78',
      '--border-delicate': '#EBDCE8',
      '--ring-track': '#F2E7F5',
    },
  },
  'sage-cream': {
    id: 'sage-cream',
    name: 'Sage & Cream',
    description: 'Botanical sage, warm linen, soft petal, and forest plum',
    swatches: ['#E9F0EA', '#F6EAE7', '#FCF9F4', '#2C3A2F'],
    vars: {
      '--bg-cream': '#FCF9F4',
      '--bg-surface': '#FFFFFF',
      '--bg-lavender': '#E9F0EA',
      '--bg-blush': '#F6EAE7',
      '--bg-pastel-pink': '#DFEAE0',
      '--accent-primary': '#5E8068',
      '--accent-secondary': '#C58D88',
      '--accent-soft': '#D7E5D9',
      '--text-plum': '#2C3A2F',
      '--text-muted': '#637366',
      '--border-delicate': '#DDE6DF',
      '--ring-track': '#EBF1EC',
    },
  },
  rosewater: {
    id: 'rosewater',
    name: 'Rosewater',
    description: 'Delicate rosewater, ivory silk, and berry ink',
    swatches: ['#FBECEF', '#F4D8DF', '#FFFDFB', '#4A2030'],
    vars: {
      '--bg-cream': '#FFFDFB',
      '--bg-surface': '#FFFFFF',
      '--bg-lavender': '#F7E7EC',
      '--bg-blush': '#FBECEF',
      '--bg-pastel-pink': '#F4D8DF',
      '--accent-primary': '#B55B77',
      '--accent-secondary': '#D98CA3',
      '--accent-soft': '#F4D6DF',
      '--text-plum': '#4A2030',
      '--text-muted': '#845968',
      '--border-delicate': '#F1DCE2',
      '--ring-track': '#F9EAEE',
    },
  },
  'dusk-plum': {
    id: 'dusk-plum',
    name: 'Dusk Plum',
    description: 'Evening plum, muted mauve, and soft twilight',
    swatches: ['#251828', '#332237', '#442D49', '#F6EAF4'],
    vars: {
      '--bg-cream': '#1E1420',
      '--bg-surface': '#2A1D2D',
      '--bg-lavender': '#36263A',
      '--bg-blush': '#3E2939',
      '--bg-pastel-pink': '#4A3148',
      '--accent-primary': '#D4A5D8',
      '--accent-secondary': '#E8A4BC',
      '--accent-soft': '#4E3754',
      '--text-plum': '#F6EAF4',
      '--text-muted': '#C3AFC5',
      '--border-delicate': '#47334B',
      '--ring-track': '#3B2A3F',
    },
  },
};
