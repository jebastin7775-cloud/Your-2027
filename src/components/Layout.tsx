import React, { useEffect, useRef, useState } from 'react';
import {
  BookHeart,
  CalendarDays,
  CheckSquare,
  Home,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Logo } from './Logo';
import { MorningBackdrop } from './MorningBackdrop';
import '../styles/haven.css';

export type AppTab =
  | 'dashboard'
  | 'habits'
  | 'monthly'
  | 'yearly'
  | 'journal'
  | 'haven'
  | 'settings';

interface LayoutProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenNewHabit?: () => void;
  roomBrightness?: number;
  roomLightsOn?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'monthly', label: 'Monthly', icon: CalendarDays },
  { id: 'yearly', label: '2027', icon: Sparkles },
  { id: 'journal', label: 'Journal', icon: BookHeart },
  { id: 'haven', label: 'Haven', icon: Home },
];

const RAIL_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'habits', label: 'Routine', icon: CheckSquare },
  { id: 'monthly', label: 'Monthly', icon: CalendarDays },
  { id: 'journal', label: 'Journal', icon: BookHeart },
  { id: 'settings', label: 'Themes', icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  onOpenNewHabit,
  roomBrightness = 72,
  roomLightsOn = true,
  children,
}) => {
  const { user, signOut, isFirebaseMode } = useAuth();
  const { error, clearError } = useData();

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const btn = tabRefs.current[activeTab];
    if (btn) {
      setPillStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  }, [activeTab]);

  const dimOpacity = roomLightsOn
    ? ((100 - roomBrightness) / 100) * 0.16
    : 0.24;

  return (
    <div className="haven-shell fixed inset-0 overflow-y-auto md:overflow-hidden">
      <MorningBackdrop dimOpacity={dimOpacity} />

      {/* Spatial Stage */}
      <div className="haven-stage relative z-10 min-h-full md:h-full flex flex-col items-center justify-start md:justify-center px-3 sm:px-6 py-4 md:py-6">
        <div className="haven-ui-layer w-full max-w-[1160px] flex flex-col items-center gap-4">
          {/* Top Centre Pill Tab Bar */}
          <div className="w-full flex items-center justify-center gap-3">
            <nav
              aria-label="Main navigation"
              className="haven-glass relative flex items-center gap-1 p-1.5 rounded-full max-w-full overflow-x-auto"
            >
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-1.5 bottom-1.5 rounded-full shadow-sm pointer-events-none"
                style={{
                  left: pillStyle.left,
                  width: pillStyle.width,
                  background: 'linear-gradient(135deg, #ffffff 0%, #fdf9f4 100%)',
                  transition:
                    'left 0.6s var(--haven-spring), width 0.6s var(--haven-spring)',
                }}
              />
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[item.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className="relative z-10 flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
                    style={{
                      color: active ? '#3d2b2e' : '#6c5458',
                      backgroundColor: active
                        ? 'rgba(255,255,255,0.9)'
                        : 'transparent',
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {onOpenNewHabit && (
                <button
                  type="button"
                  onClick={onOpenNewHabit}
                  title="Add new habit"
                  aria-label="Add new habit"
                  className="relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-[#6c5458] hover:text-[#3d2b2e] hover:rotate-90 transition-transform duration-300 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </nav>
          </div>

          {/* Spatial Row: Left Icon Rail + Main Translucent Ivory/Blush Window */}
          <div className="w-full flex items-center justify-center gap-4">
            {/* Left Slim Icon Rail */}
            <aside
              aria-label="Quick rail"
              className="hidden lg:flex flex-col items-center gap-2 p-2 rounded-full haven-glass shrink-0"
            >
              {RAIL_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                    style={{
                      backgroundColor: active ? '#ffffff' : 'transparent',
                      color: active ? '#b5727b' : '#6c5458',
                      boxShadow: active
                        ? '0 4px 12px rgba(181, 114, 123, 0.2)'
                        : 'none',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </aside>

            {/* Main Frosted Journal Window */}
            <main className="haven-glass rounded-[32px] w-full md:h-[min(650px,calc(100vh-128px))] flex flex-col overflow-hidden">
              {/* Compact Window Top Bar */}
              <div className="px-5 sm:px-7 pt-4 pb-3 flex items-center justify-between gap-3 border-b border-[#c88d94]/20 shrink-0">
                <div className="flex items-center gap-2.5">
                  <Logo size={30} showWordmark={false} />
                  <span className="font-display text-xl font-semibold tracking-tight text-[#3d2b2e]">
                    Your 2027
                  </span>
                  <span className="hidden sm:inline text-xs text-[#7c6367] italic">
                    A little space to grow, one day at a time ♡
                  </span>
                  {!isFirebaseMode && (
                    <span className="hidden md:inline-flex text-[10px] px-2.5 py-0.5 rounded-full bg-[#f6e6e8] text-[#7c6367] border border-[#c88d94]/25">
                      Local Preview
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {user && (
                    <span className="text-xs font-medium text-[#6c5458] max-w-[140px] truncate">
                      {user.displayName}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('settings')}
                    aria-label="Settings"
                    title="Settings"
                    className="lg:hidden p-2 rounded-full bg-white/70 hover:bg-white text-[#3d2b2e] cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      aria-label="Sign out"
                      title="Sign out"
                      className="p-2 rounded-full bg-white/70 hover:bg-white text-[#3d2b2e] cursor-pointer transition-colors border border-[#c88d94]/20"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Window Body */}
              <div className="haven-scroll flex-1 overflow-y-auto px-5 sm:px-7 py-5">
                {error && (
                  <div
                    role="alert"
                    className="mb-4 px-4 py-3 rounded-2xl flex items-center justify-between gap-3 text-xs bg-[#f8e4e6] border border-[#d4969e] text-[#3d2b2e]"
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
          </div>
        </div>
      </div>
    </div>
  );
};
