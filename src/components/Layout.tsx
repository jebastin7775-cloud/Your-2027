import React from 'react';
import {
  BookHeart,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { BotanicalAccents } from './BotanicalAccents';
import { Logo } from './Logo';

export type AppTab =
  | 'dashboard'
  | 'habits'
  | 'monthly'
  | 'yearly'
  | 'journal'
  | 'settings';

interface LayoutProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'monthly', label: 'Monthly', icon: CalendarDays },
  { id: 'yearly', label: '2027', icon: Sparkles },
  { id: 'journal', label: 'Journal', icon: BookHeart },
  { id: 'settings', label: 'Themes', icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  children,
}) => {
  const { user, signOut, isFirebaseMode } = useAuth();
  const { error, clearError } = useData();

  return (
    <div className="soft-gradient-bg min-h-screen flex flex-col md:flex-row relative">
      <BotanicalAccents />

      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-20 px-5 py-7 border-r"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-delicate)',
        }}
      >
        <div className="mb-8 px-1">
          <Logo size={38} showWordmark showTagline={false} />
          <p
            className="mt-2 text-xs italic leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            A little space to grow, one day at a time ♡
          </p>
        </div>

        <nav className="flex-1 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--bg-lavender)' : 'transparent',
                  color: active ? 'var(--text-plum)' : 'var(--text-muted)',
                  border: active
                    ? '1px solid var(--border-delicate)'
                    : '1px solid transparent',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div
          className="pt-4 mt-4 border-t space-y-3"
          style={{ borderColor: 'var(--border-delicate)' }}
        >
          {!isFirebaseMode && (
            <div
              className="px-3 py-2 rounded-xl text-[11px] leading-snug"
              style={{
                backgroundColor: 'var(--bg-blush)',
                color: 'var(--text-plum)',
              }}
            >
              Local Preview Mode — connect Firebase in <code>.env</code> for cloud sync.
            </div>
          )}

          {user && (
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="min-w-0">
                <p
                  className="text-sm font-semibold truncate"
                  style={{ color: 'var(--text-plum)' }}
                >
                  {user.displayName}
                </p>
                <p
                  className="text-xs truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg transition-colors cursor-pointer hover:opacity-80"
                style={{
                  backgroundColor: 'var(--bg-lavender)',
                  color: 'var(--text-plum)',
                }}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header
        className="md:hidden sticky top-0 z-20 px-4 py-3 flex items-center justify-between border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
          borderColor: 'var(--border-delicate)',
        }}
      >
        <Logo size={32} showWordmark />
        {user && (
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-medium max-w-[110px] truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              {user.displayName}
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              className="p-2 rounded-lg cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-lavender)',
                color: 'var(--text-plum)',
              }}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 relative z-10 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-blush)',
                border: '1px solid var(--accent-secondary)',
                color: 'var(--text-plum)',
              }}
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={clearError}
                aria-label="Dismiss error"
                className="p-1 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div key={activeTab} className="animate-page-in">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
          borderColor: 'var(--border-delicate)',
        }}
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer"
              style={{
                color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                backgroundColor: active ? 'var(--bg-lavender)' : 'transparent',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
