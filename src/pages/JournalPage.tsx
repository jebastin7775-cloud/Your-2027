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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Private Journal
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            A quiet, private space for daily reflections—visible only to you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <input
            aria-label="Journal date"
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl border text-xs font-medium outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-delicate)',
              color: 'var(--text-plum)',
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="planner-card p-6 lg:col-span-2 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className="font-display text-2xl font-semibold"
              style={{ color: 'var(--text-plum)' }}
            >
              {formatReadableDate(selectedDate)}
            </h2>
            {existingEntry && (
              <button
                type="button"
                onClick={() => void handleDelete()}
                aria-label="Delete entry"
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer"
                style={{
                  borderColor: 'var(--border-delicate)',
                  color: 'var(--text-muted)',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>

          {/* Mood */}
          <div>
            <span
              className="block text-xs font-medium mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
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
                    className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--bg-lavender)'
                        : 'var(--bg-cream)',
                      borderColor: active
                        ? 'var(--accent-primary)'
                        : 'var(--border-delicate)',
                      color: 'var(--text-plum)',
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
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-plum)' }}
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
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-y"
                  style={{
                    backgroundColor: 'var(--bg-cream)',
                    borderColor: 'var(--border-delicate)',
                    color: 'var(--text-plum)',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Free notes */}
          <div>
            <label
              htmlFor="journal-free-notes"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--text-plum)' }}
            >
              Free-form thoughts
            </label>
            <textarea
              id="journal-free-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything else on your mind today..."
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-y"
              style={{
                backgroundColor: 'var(--bg-cream)',
                borderColor: 'var(--border-delicate)',
                color: 'var(--text-plum)',
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs" style={{ color: 'var(--accent-primary)' }}>
              {savedNotice ? 'Entry saved privately ♡' : ''}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              }}
            >
              <Save className="w-4 h-4" />
              Save Entry
            </button>
          </div>
        </form>

        {/* Past Entries Sidebar */}
        <aside className="planner-card p-5 space-y-3 h-fit">
          <h2
            className="font-display text-xl font-semibold"
            style={{ color: 'var(--text-plum)' }}
          >
            Past Entries
          </h2>
          {journalEntries.length === 0 ? (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Your saved journal pages will appear here so you can revisit them anytime.
            </p>
          ) : (
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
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
                    className="w-full text-left p-3 rounded-xl border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--bg-lavender)'
                        : 'var(--bg-cream)',
                      borderColor: active
                        ? 'var(--accent-primary)'
                        : 'var(--border-delicate)',
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-plum)' }}>
                      <span>{entry.date}</span>
                      {entry.mood && <span>{entry.mood}</span>}
                    </div>
                    <p
                      className="text-xs mt-1 line-clamp-2"
                      style={{ color: 'var(--text-muted)' }}
                    >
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
