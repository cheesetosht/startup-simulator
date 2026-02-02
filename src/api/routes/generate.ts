import { Hono } from 'hono';
import { env } from 'cloudflare:workers';

const generateRoutes = new Hono();

interface GenerateRequest {
  startupIdea: string;
}

interface GeneratedChoice {
  text: string;
  effects: {
    cash?: number;
    hype?: number;
    morale?: number;
    features?: number;
    bugs?: number;
    users?: number;
  };
  outcome: string;
}

interface GeneratedDecision {
  id: number;
  prompt: string;
  choices: GeneratedChoice[];
}

interface GeneratedEvent {
  id: number;
  title: string;
  description: string;
  effects: {
    cash?: number;
    hype?: number;
    morale?: number;
    features?: number;
    bugs?: number;
    users?: number;
  };
}

interface GeneratedContent {
  name: string;
  tagline: string;
  decisions: GeneratedDecision[];
  events: GeneratedEvent[];
}

const SYSTEM_PROMPT = `You are a satirical startup game designer creating content for a tycoon-style video game that parodies Silicon Valley culture. Your content should be:
- Funny and slightly absurd, but grounded enough to be relatable
- Balanced for gameplay (no single choice should be obviously best)
- Specific to the startup idea provided
- PG-rated (no explicit content)

Always respond with valid JSON matching the exact schema requested.`;

const buildUserPrompt = (startupIdea: string) => `Generate game content for a startup simulator based on this idea:

"${startupIdea}"

Create:
1. A catchy startup name (1-2 words, memorable, use portmanteau or made-up tech words)
2. A satirical tagline (e.g., "Uber for X" style, in quotes)
3. 20 unique decision scenarios the founder will face
4. 15 random events that could happen

DECISION RULES:
- Each decision must have exactly 3 choices
- Choices should have meaningful tradeoffs (no obvious best choice)
- Effects can modify: cash (±1000-50000), hype (±5-20), morale (±5-20), features (±1-2), bugs (±1-3), users (±100-5000)
- At least 5 decisions should involve hiring/team situations
- At least 5 should involve product/technical decisions
- At least 5 should involve funding/investor situations
- Make them specific to this startup's domain

EVENT RULES:
- Mix of positive (40%) and negative (60%) events
- Effects similar to decisions
- Should feel random but thematic
- Include industry-specific scenarios

JSON SCHEMA (respond ONLY with this JSON object, no markdown):
{
  "name": "string (startup name)",
  "tagline": "string (satirical tagline in quotes)",
  "decisions": [
    {
      "id": number,
      "prompt": "string (situation description, 1-2 sentences)",
      "choices": [
        {
          "text": "string (choice label, 2-5 words)",
          "effects": { "cash": number, "hype": number, "morale": number, "features": number, "bugs": number, "users": number },
          "outcome": "string (what happens, 1 sentence)"
        }
      ]
    }
  ],
  "events": [
    {
      "id": number,
      "title": "string (event headline, 3-6 words)",
      "description": "string (what happened, 1-2 sentences)",
      "effects": { "cash": number, "hype": number, "morale": number, "features": number, "bugs": number, "users": number }
    }
  ]
}`;

// Clamp effect values to reasonable ranges
const clampEffects = (effects: Record<string, number | undefined>) => {
  return {
    cash: effects.cash !== undefined ? Math.max(-50000, Math.min(100000, effects.cash)) : undefined,
    hype: effects.hype !== undefined ? Math.max(-20, Math.min(20, effects.hype)) : undefined,
    morale: effects.morale !== undefined ? Math.max(-20, Math.min(20, effects.morale)) : undefined,
    features: effects.features !== undefined ? Math.max(-2, Math.min(2, effects.features)) : undefined,
    bugs: effects.bugs !== undefined ? Math.max(-3, Math.min(3, effects.bugs)) : undefined,
    users: effects.users !== undefined ? Math.max(-5000, Math.min(10000, effects.users)) : undefined,
  };
};

// Default choice to pad decisions with < 3 choices
const DEFAULT_CHOICES = [
  { text: "Do nothing", effects: {}, outcome: "You decide to wait and see." },
  { text: "Think about it", effects: { morale: -2 }, outcome: "Analysis paralysis sets in." },
  { text: "Delegate it", effects: { morale: 5 }, outcome: "Someone else handles it. Probably." }
];

// Event icons based on effect types
const getEventIcon = (effects: GeneratedEvent['effects']): string => {
  if ((effects.cash || 0) > 0) return "💰";
  if ((effects.cash || 0) < 0) return "💸";
  if ((effects.hype || 0) > 10) return "🔥";
  if ((effects.hype || 0) < -10) return "📉";
  if ((effects.morale || 0) > 10) return "🎉";
  if ((effects.morale || 0) < -10) return "😰";
  if ((effects.users || 0) > 1000) return "📈";
  if ((effects.users || 0) < 0) return "👋";
  if ((effects.bugs || 0) > 0) return "🐛";
  if ((effects.bugs || 0) < 0) return "✨";
  return "📌";
};

// Transform AI response to game format
const transformToGameFormat = (content: GeneratedContent) => {
  // Transform decisions
  const decisions = content.decisions.map((d, index) => {
    // Ensure exactly 3 choices
    let choices = d.choices.slice(0, 3);
    while (choices.length < 3) {
      choices.push(DEFAULT_CHOICES[choices.length]);
    }

    return {
      id: d.id || index + 1,
      title: d.prompt.split('.')[0] || `Decision ${index + 1}`,
      description: d.prompt,
      choices: choices.map(c => ({
        text: c.text,
        effects: clampEffects(c.effects || {}),
        resultText: c.outcome
      }))
    };
  });

  // Transform events
  const events = content.events.map((e, index) => ({
    id: e.id || index + 1,
    title: e.title,
    description: e.description,
    effects: clampEffects(e.effects || {}),
    icon: getEventIcon(e.effects || {})
  }));

  return {
    name: content.name,
    tagline: content.tagline,
    decisions,
    events
  };
};

generateRoutes.post('/', async (c) => {
  try {
    const body = await c.req.json<GenerateRequest>();
    const { startupIdea } = body;

    if (!startupIdea || startupIdea.trim().length === 0) {
      return c.json({ error: 'Startup idea is required' }, 400);
    }

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: buildUserPrompt(startupIdea) }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 8000,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      return c.json({ error: 'AI generation failed', details: errorText }, 500);
    }

    const aiResponse = await response.json() as {
      candidates: Array<{
        content: {
          parts: Array<{ text: string }>;
        };
      }>;
    };

    const content = aiResponse.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) {
      return c.json({ error: 'No content generated' }, 500);
    }

    // Parse JSON from response (handle potential markdown wrapping)
    let parsedContent: GeneratedContent;
    try {
      // Remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      parsedContent = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Content:', content.substring(0, 500));
      return c.json({ error: 'Failed to parse AI response', raw: content.substring(0, 200) }, 500);
    }

    // Validate required fields
    if (!parsedContent.name || !parsedContent.tagline || !parsedContent.decisions || !parsedContent.events) {
      return c.json({ error: 'Invalid AI response structure' }, 500);
    }

    // Transform and return
    const gameContent = transformToGameFormat(parsedContent);

    return c.json(gameContent);
  } catch (error) {
    console.error('Generate error:', error);
    return c.json({
      error: 'Generation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

export { generateRoutes };
