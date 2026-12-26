import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Save, Trash2 } from 'lucide-react';
import { JOURNAL_MOODS, JOURNAL_PROMPTS } from '../constants/habits';
import { useData } from '../contexts/DataContext';
import type { JournalMood, JournalPrompts } from '../types';
import { formatReadableDate, getTodayKey } from '../utils/dates';

const EMPTY_PROMPTS: JournalPrompts = {
  happy: '',
  accomplished: '',
  improve: '',
  grateful: '',
  priority: '',
};

export const JournalPage: React.FC = () => {
  const { journalEntries, saveJournalEntry, deleteJournalEntry } = useData();
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [mood, setMood] = useState<JournalMood | undefined>('Peaceful');
  const [prompts, setPrompts] = useState<JournalPrompts>({ ...EMPTY_PROMPTS });
  const [notes, setNotes] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const existingEntry = useMemo(
    () => journalEntries.find((e) => e.date === selectedDate),
    [journalEntries, selectedDate]
  );

  useEffect(() => {
    if (existingEntry) {
      setMood(existingEntry.mood);
      setPrompts({ ...EMPTY_PROMPTS, ...existingEntry.prompts });
      setNotes(existingEntry.notes);
    } else {
      setMood('Peaceful');
      setPrompts({ ...EMPTY_PROMPTS });
      setNotes('');
    }
    setSavedNotice(false);
  }, [existingEntry, selectedDate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveJournalEntry({
      id: selectedDate,
      date: selectedDate,
      mood,
      prompts,
      notes,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDelete = async () => {
    if (!existingEntry) return;
    await deleteJournalEntry(existingEntry.id);
    setPrompts({ ...EMPTY_PROMPTS });
    setNotes('');
  };

  return (
    <div className="space-y-5 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            Private Journal
          </h1>
          <p className="text-sm text-white/65">
            A quiet, private space for daily reflections—visible only to you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--haven-m2)' }} />
          <input
            aria-label="Journal date"
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="haven-input px-3 py-2 text-xs font-medium"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Editor */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="haven-card p-5 sm:p-6 lg:col-span-2 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-white">
              {formatReadableDate(selectedDate)}
            </h2>
            {existingEntry && (
              <button
                type="button"
                onClick={() => void handleDelete()}
                aria-label="Delete entry"
                className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>

          {/* Mood */}
          <div>
            <span className="block text-xs font-medium mb-2 text-white/70">
              How did today feel?
            </span>
            <div className="flex flex-wrap gap-2">
              {JOURNAL_MOODS.map((m) => {
                const active = mood === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(m.value)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
                    style={{
                      background: active
                        ? 'var(--haven-grad)'
                        : 'rgba(255,255,255,0.08)',
                      borderColor: active
                        ? 'rgba(255,255,255,0.45)'
                        : 'rgba(255,255,255,0.16)',
                      color: active ? '#142a26' : '#ffffff',
                    }}
                  >
                    {m.emoji} {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompts */}
          <div className="space-y-4">
            {JOURNAL_PROMPTS.map((p) => (
              <div key={p.key}>
                <label
                  htmlFor={`prompt-${p.key}`}
                  className="block text-xs font-semibold mb-1.5 text-white/90"
                >
                  {p.label}
                </label>
                <textarea
                  id={`prompt-${p.key}`}
                  rows={2}
                  value={prompts[p.key]}
                  onChange={(e) =>
                    setPrompts((prev) => ({ ...prev, [p.key]: e.target.value }))
                  }
                  placeholder={p.placeholder}
                  className="haven-input w-full px-3.5 py-2.5 text-sm resize-y"
                />
              </div>
            ))}
          </div>

          {/* Free notes */}
          <div>
            <label
              htmlFor="journal-free-notes"
              className="block text-xs font-semibold mb-1.5 text-white/90"
            >
              Free-form thoughts
            </label>
            <textarea
              id="journal-free-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything else on your mind today..."
              className="haven-input w-full px-3.5 py-2.5 text-sm resize-y"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs" style={{ color: 'var(--haven-m2)' }}>
              {savedNotice ? 'Entry saved privately ♡' : ''}
            </span>
            <button
              type="submit"
              className="haven-btn-mint inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Entry
            </button>
          </div>
        </form>

        {/* Past Entries Sidebar */}
        <aside className="haven-card p-5 space-y-3 h-fit">
          <h2 className="text-lg font-semibold text-white">Past Entries</h2>
          {journalEntries.length === 0 ? (
            <p className="text-xs leading-relaxed text-white/65">
              Your saved journal pages will appear here so you can revisit them anytime.
            </p>
          ) : (
            <div className="haven-scroll space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {journalEntries.map((entry) => {
                const active = entry.date === selectedDate;
                const preview =
                  entry.prompts.happy ||
                  entry.prompts.grateful ||
                  entry.notes ||
                  'Saved reflection';
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedDate(entry.date)}
                    className={`w-full text-left p-3 rounded-2xl border transition-colors cursor-pointer ${
                      active
                        ? 'haven-mint-card'
                        : 'bg-white/6 border-white/14 hover:bg-white/12 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{entry.date}</span>
                      {entry.mood && <span>{entry.mood}</span>}
                    </div>
                    <p className="text-xs mt-1 line-clamp-2 opacity-80">
                      {preview}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
