# Your 2027

> *A little space to grow, one day at a time ♡*

**Your 2027** is an open-source, multi-user habit-tracking and personal growth web application designed to feel like a calm blend of a personal journal, a digital planner, and a modern productivity tool.

---

## Features

- **Multi-User Authentication & Data Isolation**: Google OAuth and Email/Password authentication powered by Firebase Auth, with strict per-user Firestore security rules (`firestore.rules`). Includes a Local Preview Mode when Firebase credentials are not yet configured.
- **Personalized Daily Dashboard**: Welcomes the signed-in user by name, displays current date, animated daily completion ring, completed vs. pending habits, active streak, 7-day progress bars, rotating motivational messages, and one-tap check-ins.
- **Flexible Habit Tracking**:
  - Optional 15-habit starter template (can be loaded on onboarding or skipped).
  - Create, edit, and delete habits with custom targets, categories (`Health`, `Fitness`, `Learning`, `Mindfulness`, `Personal development`), and schedules (`Daily`, `Weekdays`, `Weekends`, `Custom days`).
  - Date picker to review and correct past check-ins.
- **Monthly Progress**: Monthly completion percentage, calendar heatmap, habit-wise consistency bars, most consistent habit highlight, weekly breakdown, achievements, and persistent monthly reflections.
- **2027 Yearly Overview**: Overall yearly completion, total check-ins, 12-month performance comparison, 365-day growth mosaic, habit consistency ranking, longest streak, milestones, and a Year-End Reflection keepsake that unlocks on **December 31, 2027**.
- **Private Personal Journal**: Daily mood selector, 5 guided reflection prompts, free-form notes, and a revisitable entry history private to each account.
- **Pinterest Morning Aesthetic**: Full-bleed morning window photography (`public/bg-morning.jpg`) layered with translucent ivory, blush pink, and champagne-beige overlays, soft windowpane shadows, sheer curtain edges, and delicate corner botanicals (`MorningBackdrop`).
- **Haven Spatial Experience**: Interactive room lighting controls (brightness and lights toggle), ambient soundscapes, and spatial frosted-glass cards (`HavenPage` + `src/styles/haven.css`).
- **Configurable Themes & Accessibility**: 4 curated colour palettes (*Blush & Lavender*, *Sage & Cream*, *Rosewater*, *Dusk Plum*), responsive pill navigation and quick-rail layout, and full `prefers-reduced-motion` support.

---

## How the Code Flows

### Architecture Overview

```mermaid
flowchart TD
  A["index.html -> src/main.tsx"] --> B["App.tsx"]
  B --> C["ThemeProvider (CSS Variables)"]
  B --> D["AuthProvider (Firebase Auth or LocalAuth)"]
  B --> E["DataProvider (User State & Optimistic Updates)"]
  D -->|"user == null"| F["AuthPage (Sign In / Sign Up)"]
  D -->|"user != null"| G["Layout (MorningBackdrop + Pill Nav / Quick Rail)"]
  G --> H1["DashboardPage"]
  G --> H2["HabitsPage + HabitModal"]
  G --> H3["MonthlyProgressPage"]
  G --> H4["YearlyOverviewPage"]
  G --> H5["JournalPage"]
  G --> H6["HavenPage"]
  G --> H7["SettingsPage"]
  E <--> I{"isFirebaseConfigured?"}
  I -->|"Yes"| J["FirestoreRepository (users/{uid}/...)"]
  I -->|"No"| K["LocalStorageRepository (your2027:{uid}:...)"]
```

### 1. Entry & Provider Hierarchy
1. `src/main.tsx` mounts `App` from `src/App.tsx`.
2. `App` wraps the application in three contexts:
   - `ThemeProvider` (`src/contexts/ThemeContext.tsx`): Reads the saved theme from `localStorage` and applies CSS custom properties from `src/constants/themes.ts` onto `document.documentElement`.
   - `AuthProvider` (`src/contexts/AuthContext.tsx`): Checks `isFirebaseConfigured` in `src/services/firebase.ts`. If Firebase environment variables are present, it subscribes to `onAuthStateChanged`; otherwise, it uses `src/services/localAuth.ts`.
   - `DataProvider` (`src/contexts/DataContext.tsx`): Listens to `user` from `AuthContext`. When a user signs in, it loads their habits, check-ins, journal entries, monthly reflections, and settings in parallel via `repository`. When the user signs out, all in-memory state is cleared immediately.

### 2. Data & Persistence Flow (`src/services/repository.ts`)
- Both cloud and local storage implement the same `DataRepository` interface:
  - **Cloud mode (`FirestoreRepository`)**: Reads and writes under `users/{userId}/habits`, `users/{userId}/checkins`, `users/{userId}/journal`, `users/{userId}/monthlyReflections`, and `users/{userId}/meta/settings`. Access is enforced by `firestore.rules` (`request.auth != null && request.auth.uid == userId`).
  - **Local Preview mode (`LocalStorageRepository`)**: Namespaces all keys under `your2027:{userId}:{slice}` so multiple local accounts remain isolated.
- `DataContext` performs optimistic UI updates and rolls back state while surfacing an error banner if a repository write fails.

### 3. Progress & Analytics Flow (`src/utils/progress.ts` & `src/utils/dates.ts`)
- All daily, weekly, monthly, and yearly metrics are derived on the fly from `habits`, `checkIns`, and `journalEntries`:
  - `calculateDailyProgress`: Filters habits scheduled on a given `YYYY-MM-DD` date (`daily`, `weekdays`, `weekends`, or `custom` days) and computes completed vs. pending counts and percentage.
  - `calculateCurrentStreak` & `calculateLongestStreak`: Walks calendar days using local-date helpers in `src/utils/dates.ts` to count consecutive active days.
  - `calculateMonthlyStats`: Generates the calendar heatmap, per-habit completion rates, most consistent habit, weekly breakdown, and unlocked monthly badges.
  - `calculateYearlyStats`: Aggregates all 12 months of 2027 into a monthly comparison chart, 365-day growth mosaic, habit consistency ranking, milestones, and checks `isYearEndUnlocked` (`>= 2027-12-31`) for the Year-End Reflection keepsake.

### 4. Project Structure

```text
public/
└── bg-morning.jpg    # Full-page Pinterest Morning Aesthetic background photo

src/
├── components/       # Reusable UI (Layout, MorningBackdrop, Logo, ProgressRing, HabitModal, BotanicalAccents)
├── constants/        # Starter habit template, prompts, motivational quotes, theme palettes
├── contexts/         # AuthContext, DataContext, ThemeContext
├── pages/            # DashboardPage, HabitsPage, MonthlyProgressPage, YearlyOverviewPage, JournalPage, HavenPage, SettingsPage, AuthPage
├── services/         # firebase.ts, repository.ts (Firestore + LocalStorage), localAuth.ts
├── styles/           # haven.css (Pinterest Morning Aesthetic & frosted-glass styles)
├── test/             # Vitest unit & integration tests
├── types/            # Shared TypeScript interfaces
└── utils/            # Date helpers, progress/streak calculations, input validation
```

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, CSS Custom Properties (themeable palettes)
- **Icons**: Lucide React
- **Backend & Auth**: Firebase Authentication (Google OAuth + Email/Password) & Cloud Firestore
- **Testing**: Vitest, React Testing Library, jsdom

---

## Getting Started

### 1. Prerequisites

- Node.js 20+ and npm

### 2. Installation

```bash
git clone https://github.com/jebastin7775-cloud/Your-2027.git
cd Your-2027
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env` and add your Firebase project credentials:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> **Note:** Never commit `.env` to version control. If `.env` is not configured, the app runs in **Local Preview Mode** using browser `localStorage` with per-user isolation.

### 4. Firebase Configuration

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → Sign-in method → **Google** and **Email/Password**.
3. Create a **Cloud Firestore** database.
4. Deploy the included security rules (`firestore.rules`) so each user can only access their own `users/{userId}` documents:
   ```bash
   firebase deploy --only firestore:rules
   ```

### 5. Local Development

```bash
npm run dev
```

### 6. Running Tests & Building

```bash
npm test
npm run build
```

---

## Deployment (Vercel)

1. Push your fork to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
4. Deploy! Add your Vercel domain to **Firebase Console → Authentication → Settings → Authorized domains**.

---

## Contributing

Contributions are warmly welcomed! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

This project is licensed under the [MIT License](LICENSE).
