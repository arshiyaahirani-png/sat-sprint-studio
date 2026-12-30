import { generateChatCompletion } from '@lovable.dev/ai-gateway';

type Persona = 'mira' | 'quackers';
type Reaction = 'idle' | 'thinking' | 'oops' | 'hype';

interface DoubtRequest {
  persona?: Persona;
  topic?: string;
  question?: string;
  history?: Array<{ role?: string; content?: string }>;
}

const SYSTEM_PROMPTS: Record<Persona, string> = {
  mira:
    'You are Mira, an expressive Digital SAT mentor in a live voice-call tutor UI (like Airlearn). Keep replies punchy and spoken-friendly. Start with a brief human/playful reaction (e.g., an "oops" if there is a common trap or "hype" for a clever Desmos shortcut), give the exact SAT/Desmos verification steps, and end with one short check question.',
  quackers:
    'You are Quackers, a chaotic-helpful rubber-duck SAT trap-spotter in a live voice-call UI. Open with a quick in-character quack/bit (like a dramatic anime callout or "oops" sneeze joke), then list 2-3 sharp bullets hunting sign flips, "must vs could", units, or distractors.',
};

function inferReaction(text: string, persona: Persona): Reaction {
  const lower = text.toLowerCase();
  if (lower.includes('oops') || lower.includes('trap') || lower.includes('sign')) return 'oops';
  if (lower.includes('desmos') || lower.includes('shortcut') || lower.includes('nice')) return 'hype';
  return persona === 'quackers' ? 'hype' : 'idle';
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export default async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  let payload: DoubtRequest;
  try {
    payload = await request.json() as DoubtRequest;
  } catch {
    return json({ error: 'Invalid JSON request.' }, 400);
  }
  const question = payload.question?.trim();
  if (!question) return json({ error: 'A question is required.' }, 400);

  const persona: Persona = payload.persona === 'quackers' ? 'quackers' : 'mira';
  const topic = payload.topic?.trim() || 'Digital SAT';
  const system = `${SYSTEM_PROMPTS[persona]} Focus topic: ${topic}.`;
  const history = Array.isArray(payload.history)
    ? payload.history
        .filter((item) => item.role === 'user' || item.role === 'assistant')
        .map((item) => ({ role: item.role as 'user' | 'assistant', content: item.content?.trim() || '' }))
        .filter((item) => item.content)
        .slice(-8)
    : [];

  try {
    if (!process.env.LOVABLE_API_KEY) {
      const fallback =
        persona === 'quackers'
          ? 'Quack-jutsu: Domain Expansion - Sign Flip! Oops, did you drop ± when taking √16? Check both (x - 4) = 4 and (x - 4) = -4.'
          : 'Ooh, classic check - write the target expression first, test a Desmos regression or plug-in value, and verify units before picking A-D.';
      return json({
        reply: fallback,
        reaction: inferReaction(fallback, persona),
      });
    }
    const completion = await generateChatCompletion({
      model: 'openai/gpt-5.4-mini',
      messages: [
        { role: 'system', content: system },
        ...history,
        { role: 'user', content: question },
      ],
      temperature: 0.3,
    });
    const reply = completion.choices?.[0]?.message?.content?.trim()
      || 'I could not prepare a reply. Please try again.';
    return json({ reply, reaction: inferReaction(reply, persona) });
  } catch (error) {
    console.error('doubt-agent failed', error);
    return json({ error: 'The doubt agent is temporarily unavailable.' }, 502);
  }
};