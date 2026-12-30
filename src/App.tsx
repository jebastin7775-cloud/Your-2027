import { useState } from 'react';
import { GlowCursor } from './components/GlowCursor';
import { HabitModal } from './components/HabitModal';
import { Layout, type AppTab } from './components/Layout';
import { MochiCompanion } from './components/MochiCompanion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider, useData } from './contexts/DataContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HabitsPage } from './pages/HabitsPage';
import { JournalPage } from './pages/JournalPage';
import { MonthlyProgressPage } from './pages/MonthlyProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { YearlyOverviewPage } from './pages/YearlyOverviewPage';
import type { Habit } from './types';

function AuthenticatedApp() {
  const { user, loading } = useAuth();
  const { addHabit, updateHabit, latestCompanionEvent } = useData();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  if (loading) {
    return (
      <div className="haven-shell fixed inset-0 bg-[#1b1a14] flex items-center justify-center">
        <p className="text-xl font-semibold text-white">
          Preparing your space...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const openNewHabit = () => {
    setEditingHabit(null);
    setModalOpen(true);
  };

  const openEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  return (
    <>
      <Layout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNewHabit={openNewHabit}
      >
        {activeTab === 'dashboard' && (
          <DashboardPage
            onOpenNewHabit={openNewHabit}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'habits' && (
          <HabitsPage
            onOpenNewHabit={openNewHabit}
            onEditHabit={openEditHabit}
          />
        )}
        {activeTab === 'monthly' && <MonthlyProgressPage />}
        {activeTab === 'yearly' && <YearlyOverviewPage />}
        {activeTab === 'journal' && <JournalPage />}
        {activeTab === 'settings' && <SettingsPage />}
      </Layout>

      <HabitModal
        isOpen={modalOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={async (data) => {
          if (editingHabit) {
            await updateHabit({ ...editingHabit, ...data });
          } else {
            await addHabit(data);
          }
        }}
      />

      <MochiCompanion latestEvent={latestCompanionEvent} />
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <GlowCursor />
          <AuthenticatedApp />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
