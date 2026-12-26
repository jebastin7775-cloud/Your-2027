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
    <div className="space-y-5 text-[#3d2b2e]">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#3d2b2e]">
          Themes &amp; Preferences
        </h1>
        <p className="text-sm text-[#7c6367]">
          Personalize your colour palette and gentle daily reminders.
        </p>
      </div>

      {/* Theme Selector */}
      <section className="haven-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-[#b5727b]" />
          <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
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
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  active ? 'haven-mint-card' : 'haven-card'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#3d2b2e]">
                    {palette.name}
                  </p>
                  <p className="text-xs mt-0.5 text-[#7c6367]">
                    {palette.description}
                  </p>
                  <div className="flex items-center gap-1.5 mt-3">
                    {palette.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-[#c88d94]/35"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {active && (
                  <span className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-[#b5727b] text-white">
                    <Check className="w-4 h-4" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional Reminders */}
      <section className="haven-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#b5727b]" />
          <h2 className="font-display text-2xl font-semibold text-[#3d2b2e]">
            Optional Check-in Reminder
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#3d2b2e]">
              Daily gentle reminder
            </p>
            <p className="text-xs text-[#7c6367]">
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
              className="haven-input px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => void handleToggleReminders()}
              className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                settings.remindersEnabled
                  ? 'haven-btn-mint'
                  : 'border border-[#c88d94]/35 bg-white/75 text-[#3d2b2e]'
              }`}
            >
              {settings.remindersEnabled ? 'Enabled' : 'Enable'}
            </button>
          </div>
        </div>

        {reminderStatus && (
          <p className="text-xs text-[#b5727b]">{reminderStatus}</p>
        )}
      </section>
    </div>
  );
};
