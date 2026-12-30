// Serverless backend endpoint for Mochi AI Companion.
// Keeps GEMINI_API_KEY strictly on the server—never exposed to frontend code.

interface CompanionRequestBody {
  message?: string;
  stats?: {
    displayName?: string;
    dailyCompleted?: number;
    dailyTotal?: number;
    dailyPercentage?: number;
    pendingHabitNames?: string[];
    streak?: number;
    weeklyCompleted?: number;
    monthlyPercentage?: number;
    growthStageName?: string;
    growthPoints?: number;
  };
}

interface ServerlessRequest {
  method?: string;
  body?: CompanionRequestBody;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (payload: unknown) => void;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'AI service not configured' });
    return;
  }

  const message = (req.body?.message ?? '').trim().slice(0, 500);
  if (!message) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  const stats = req.body?.stats ?? {};
  const systemInstruction = [
    'You are Mochi, a tiny, adorable, cheerful, and supportive AI companion inside the "Your 2027" habit-tracking dashboard.',
    'Keep responses concise (2-4 warm sentences), uplifting, and guilt-free.',
    'Only reference the real user statistics provided below. NEVER invent or exaggerate progress, streaks, or achievements.',
    `User name: ${stats.displayName || 'Friend'}`,
    `Today: ${stats.dailyCompleted ?? 0}/${stats.dailyTotal ?? 0} habits (${stats.dailyPercentage ?? 0}%)`,
    `Pending today: ${(stats.pendingHabitNames ?? []).slice(0, 4).join(', ') || 'None'}`,
    `Current streak: ${stats.streak ?? 0} days`,
    `Weekly completions: ${stats.weeklyCompleted ?? 0}`,
    `Monthly completion: ${stats.monthlyPercentage ?? 0}%`,
    `Growth Tree: ${stats.growthStageName ?? 'Seed'} (${stats.growthPoints ?? 0} pts)`,
  ].join('\n');

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 220,
          },
        }),
      }
    );

    if (!response.ok) {
      res.status(502).json({ error: 'Upstream AI request failed' });
      return;
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Empty AI response' });
      return;
    }

    res.status(200).json({ reply, source: 'ai' });
  } catch {
    res.status(502).json({ error: 'AI service unavailable' });
  }
}
