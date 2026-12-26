import React, { useState } from 'react';
import { Bell, Check, Palette } from 'lucide-react';
import { THEMES } from '../constants/themes';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import type { ThemeId } from '../types';

export const SettingsPage: React.FC = () => {
  const { themeId } = useTheme();
  const { settings, updateSettings } = useData();
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);

  const handleSelectTheme = async (id: ThemeId) => {
    await updateSettings({ theme: id });
  };

  const handleToggleReminders = async () => {
    const nextEnabled = !settings.remindersEnabled;
    if (nextEnabled && typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          setReminderStatus(
            'Browser notifications were not granted, but your preference is saved.'
          );
        } else {
          setReminderStatus('Gentle reminders enabled.');
        }
      }
    }
    await updateSettings({ remindersEnabled: nextEnabled });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-display text-3xl font-semibold"
          style={{ color: 'var(--text-plum)' }}
        >
          Themes &amp; Preferences
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Personalize your colour palette and gentle daily reminders.
        </p>
      </div>

      {/* Theme Selector */}
      <section className="planner-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Colour Palette
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.values(THEMES).map((palette) => {
            const active = themeId === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => void handleSelectTheme(palette.id)}
                className="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3"
                style={{
                  backgroundColor: active
                    ? 'var(--bg-lavender)'
                    : 'var(--bg-cream)',
                  borderColor: active
                    ? 'var(--accent-primary)'
                    : 'var(--border-delicate)',
                }}
              >
                <div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: 'var(--text-plum)' }}
                  >
                    {palette.name}
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {palette.description}
                  </p>
                  <div className="flex items-center gap-1.5 mt-3">
                    {palette.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border"
                        style={{
                          backgroundColor: hex,
                          borderColor: 'var(--border-delicate)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {active && (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional Reminders */}
      <section className="planner-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Optional Check-in Reminder
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-plum)' }}>
              Daily gentle reminder
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              A calm nudge to log your habits—no noisy pop-ups.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              aria-label="Reminder time"
              type="time"
              value={settings.reminderTime}
              onChange={(e) =>
                void updateSettings({ reminderTime: e.target.value })
              }
              className="px-3 py-1.5 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-cream)',
                borderColor: 'var(--border-delicate)',
                color: 'var(--text-plum)',
              }}
            />
            <button
              type="button"
              onClick={() => void handleToggleReminders()}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: settings.remindersEnabled
                  ? 'var(--accent-primary)'
                  : 'var(--bg-cream)',
                color: settings.remindersEnabled ? '#FFFFFF' : 'var(--text-plum)',
                border: '1px solid var(--border-delicate)',
              }}
            >
              {settings.remindersEnabled ? 'Enabled' : 'Enable'}
            </button>
          </div>
        </div>

        {reminderStatus && (
          <p className="text-xs" style={{ color: 'var(--accent-primary)' }}>
            {reminderStatus}
          </p>
        )}
      </section>
    </div>
  );
};
