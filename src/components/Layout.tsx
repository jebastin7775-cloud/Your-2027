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
import '../styles/haven.css';

const ROOM_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_005751_ccbea518-0364-45d9-8951-be0c8e36bd0a.mp4';
const ROOM_POSTER =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005657_e8371ddf-b918-4539-b7c2-07cd5010e4e6.png&w=1920&q=85';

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
  { id: 'settings', label: 'Settings', icon: Settings },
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

  const roomRef = useRef<HTMLDivElement | null>(null);
  const uiLayerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  // Update sliding white tab indicator
  useEffect(() => {
    const btn = tabRefs.current[activeTab];
    if (btn) {
      setPillStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  }, [activeTab]);

  // Smooth mouse 3D parallax (desktop only, respects reduced motion)
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced || window.innerWidth <= 900) return;

    let targetX = 0;
    let targetY = 0;
    let sx = 0;
    let sy = 0;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const tick = () => {
      sx += (targetX - sx) * 0.05;
      sy += (targetY - sy) * 0.05;

      if (roomRef.current) {
        roomRef.current.style.transform = `scale(1.04) translate(${sx * 18}px, ${sy * 12}px)`;
      }
      if (uiLayerRef.current) {
        uiLayerRef.current.style.transform = `rotateY(${sx * 3.5}deg) rotateX(${-sy * 2.5}deg) translate(${sx * -12}px, ${sy * -8}px)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const dimOpacity = roomLightsOn
    ? ((100 - roomBrightness) / 100) * 0.28
    : 0.34;
  const sunOpacity = roomLightsOn ? (roomBrightness / 100) * 0.9 : 0.12;

  return (
    <div className="haven-shell fixed inset-0 overflow-y-auto md:overflow-hidden">
      {/* Full-screen Looping Living Room Video */}
      <div
        ref={roomRef}
        className="fixed -inset-[3%] z-0 transition-transform duration-150 ease-out pointer-events-none"
      >
        <video
          className="w-full h-full object-cover"
          src={ROOM_VIDEO}
          poster={ROOM_POSTER}
          autoPlay
          loop
          muted
          playsInline
        />
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: sunOpacity,
            background:
              'radial-gradient(40% 50% at 18% 30%, rgba(255,236,190,0.35), transparent 70%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 55%, rgba(20,18,14,0.42) 100%)',
          }}
        />
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            backgroundColor: '#1b1a14',
            opacity: dimOpacity,
          }}
        />
      </div>

      {/* Spatial Stage */}
      <div className="haven-stage relative z-10 min-h-full md:h-full flex flex-col items-center justify-start md:justify-center px-3 sm:px-6 py-4 md:py-6">
        <div
          ref={uiLayerRef}
          className="haven-ui-layer w-full max-w-[1160px] flex flex-col items-center gap-4"
        >
          {/* Top Centre Pill Tab Bar */}
          <div className="w-full flex items-center justify-center gap-3">
            <nav
              aria-label="Main navigation"
              className="haven-glass relative flex items-center gap-1 p-1.5 rounded-full max-w-full overflow-x-auto"
            >
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-1.5 bottom-1.5 rounded-full bg-white shadow-sm pointer-events-none"
                style={{
                  left: pillStyle.left,
                  width: pillStyle.width,
                  transition:
                    'left 0.7s var(--haven-spring), width 0.7s var(--haven-spring)',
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
                      color: active ? '#1b1d19' : 'rgba(255,255,255,0.88)',
                      backgroundColor: active
                        ? 'rgba(255,255,255,0.92)'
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
                  className="relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:rotate-90 transition-transform duration-300 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </nav>
          </div>

          {/* Spatial Row: Left Icon Rail + Main Frosted-Glass Window */}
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
                    className="w-11 h-11 rounded-full flex items-center justify-center transition-all hover:scale-108 cursor-pointer"
                    style={{
                      backgroundColor: active ? '#ffffff' : 'transparent',
                      color: active ? '#1b1d19' : 'rgba(255,255,255,0.85)',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </aside>

            {/* Main Frosted-Glass Window */}
            <main className="haven-glass rounded-[32px] w-full md:h-[min(650px,calc(100vh-128px))] flex flex-col overflow-hidden">
              {/* Compact Window Top Bar */}
              <div className="px-5 sm:px-7 pt-4 pb-3 flex items-center justify-between gap-3 border-b border-white/12 shrink-0">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: 'var(--haven-grad)' }}
                  />
                  <span className="text-sm font-semibold tracking-tight text-white">
                    Your 2027
                  </span>
                  <span className="hidden sm:inline text-xs text-white/60 italic">
                    A little space to grow, one day at a time ♡
                  </span>
                  {!isFirebaseMode && (
                    <span className="hidden md:inline-flex text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                      Local Preview
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {user && (
                    <span className="text-xs font-medium text-white/80 max-w-[140px] truncate">
                      {user.displayName}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('settings')}
                    aria-label="Settings"
                    title="Settings"
                    className="lg:hidden p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      aria-label="Sign out"
                      title="Sign out"
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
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
                    className="mb-4 px-4 py-3 rounded-2xl flex items-center justify-between gap-3 text-xs bg-rose-500/20 border border-rose-300/35 text-white"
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
