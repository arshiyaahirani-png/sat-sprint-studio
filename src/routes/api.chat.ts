import { createFileRoute } from '@tanstack/react-router';
import { findAppQuestion } from '@/lib/mira-question-bank';

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: { message?: unknown };
        try {
          payload = await request.json() as { message?: unknown };
        } catch {
          return Response.json({ error: 'Invalid JSON request.' }, { status: 400 });
        }

        if (typeof payload.message !== 'string' || !payload.message.trim()) {
          return Response.json({ error: 'A SAT question is required.' }, { status: 400 });
        }

        const item = findAppQuestion(payload.message);
        if (!item) {
          return Response.json({
            reply: 'I can only answer SAT questions available in this app, and I could not find a matching question.',
            reaction: 'idle',
          });
        }

        const correctLetter = String.fromCharCode(65 + item.choices.indexOf(item.answer));
        return Response.json({
          reply: [
            `Matched app question: ${item.question}`,
            `Answer: ${correctLetter}. ${item.answer}`,
            `Why: ${item.explanation}`,
          ].join('\n\n'),
          reaction: 'hype',
        });
      },
    },
  },
});
