import { useState } from 'react';
import { GlowCursor } from './components/GlowCursor';
import { HabitModal } from './components/HabitModal';
import { Layout, type AppTab } from './components/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider, useData } from './contexts/DataContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HabitsPage } from './pages/HabitsPage';
import { HavenPage } from './pages/HavenPage';
import { JournalPage } from './pages/JournalPage';
import { MonthlyProgressPage } from './pages/MonthlyProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { YearlyOverviewPage } from './pages/YearlyOverviewPage';
import type { Habit } from './types';

function AuthenticatedApp() {
  const { user, loading } = useAuth();
  const { addHabit, updateHabit } = useData();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [roomBrightness, setRoomBrightness] = useState(72);
  const [roomLightsOn, setRoomLightsOn] = useState(true);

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
        roomBrightness={roomBrightness}
        roomLightsOn={roomLightsOn}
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
        {activeTab === 'haven' && (
          <HavenPage
            brightness={roomBrightness}
            onBrightnessChange={setRoomBrightness}
            lightsOn={roomLightsOn}
            onLightsChange={setRoomLightsOn}
          />
        )}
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
