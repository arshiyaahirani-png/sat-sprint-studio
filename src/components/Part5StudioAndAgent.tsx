import React, { useEffect, useState } from 'react';

type PersonaId = 'mira' | 'quackers';
type Reaction = 'idle' | 'thinking' | 'oops' | 'hype';

interface Message {
  id: string;
  sender: PersonaId | 'user';
  text: string;
  timestamp: string;
}

interface AgentReply {
  reply?: string;
  reaction?: Reaction;
  error?: string;
}

interface PersonaConfig {
  id: PersonaId;
  name: string;
  role: string;
  avatar: string;
  badge: string;
  greeting: string;
}

const PERSONAS: Record<PersonaId, PersonaConfig> = {
  mira: {
    id: 'mira',
    name: 'Mira',
    role: 'Precision SAT Mentor',
    avatar: '/assets/ai-agent-mentor.jpg',
    badge: 'Desmos & Strategy',
    greeting: "Share the SAT question or weak spot you're stuck on, and we'll break down the fastest verification path.",
  },
  quackers: {
    id: 'quackers',
    name: 'Quackers',
    role: 'Trap-Spotter Duck',
    avatar: '/assets/ai-agent-duck.jpg',
    badge: 'Rubber-Duck Check',
    greeting: "Tell me what you think the answer is and why — I'll hunt for sign flips, units, and classic College Board traps.",
  },
};

export function Part5StudioAndAgent({
  initialTopic = 'Digital SAT Quant & Desmos',
  initialQuestion,
}: {
  initialTopic?: string;
  initialQuestion?: string;
}) {
  const [activePersona, setActivePersona] = useState<PersonaId>('mira');
  const [topic, setTopic] = useState(initialTopic);
  const [input, setInput] = useState(initialQuestion ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const [reaction, setReaction] = useState<Reaction>('idle');
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome-mira', sender: 'mira', text: PERSONAS.mira.greeting, timestamp: 'Ready' },
  ]);

  useEffect(() => {
    if (initialQuestion) setInput(initialQuestion);
  }, [initialQuestion]);

  const persona = PERSONAS[activePersona];

  function switchPersona(next: PersonaId) {
    setActivePersona(next);
    setError(null);
    setReaction('idle');
    setMessages((prev) => [
      ...prev,
      {
        id: `${next}-${Date.now()}`,
        sender: next,
        text: PERSONAS[next].greeting,
        timestamp: 'Switched',
      },
    ]);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);
    setReaction('thinking');
    setError(null);

    try {
      const miraRequest = activePersona === 'mira';
      const response = await fetch(
        miraRequest ? '/api/chat' : '/.netlify/functions/doubt-agent',
        {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          miraRequest
            ? { message: trimmed }
            : {
                persona: activePersona,
                topic,
                question: trimmed,
                history: nextHistory.slice(-8).map((message) => ({
                  role: message.sender === 'user' ? 'user' : 'assistant',
                  content: message.text,
                })),
              },
        ),
      });
      const data = await response.json() as AgentReply;
      if (!response.ok) throw new Error(data.error || 'Doubt agent request failed.');
      setReaction(data.reaction ?? 'idle');
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: activePersona,
          text: data.reply || 'I could not prepare a reply.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (caught) {
      setReaction('idle');
      setError(caught instanceof Error ? caught.message : 'Could not reach the doubt agent.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="tutor-persona-studio">
      <header className="tutor-persona-header">
        <div className="tutor-persona-current">
          <img src={persona.avatar} alt={`${persona.name} — ${persona.role}`} />
          <div>
            <div className="tutor-persona-name"><h2>{persona.name}</h2><span>{persona.badge}</span></div>
            <p>{persona.role}</p>
            <span className={`tutor-reaction tutor-reaction-${reaction}`}>
              {reaction === 'thinking' ? 'Thinking...' : reaction === 'oops' ? 'Oops!' : reaction === 'hype' ? 'Hype!' : 'Ready'}
            </span>
          </div>
        </div>
        <div className="tutor-persona-switcher">
          {(['mira', 'quackers'] as PersonaId[]).map((id) => {
            const option = PERSONAS[id];
            return (
              <button key={id} type="button" onClick={() => switchPersona(id)} className={activePersona === id ? 'active' : ''}>
                <img src={option.avatar} alt="" />{option.name}
              </button>
            );
          })}
        </div>
      </header>
      <label className="tutor-topic">
        <span>Focus</span>
        <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Quadratics, Desmos, or Craft & Structure" />
      </label>
      <div className="tutor-message-list" aria-live="polite">
        {messages.map((message) => {
          const isUser = message.sender === 'user';
          const sender = isUser ? null : PERSONAS[message.sender as PersonaId];
          return (
            <div key={message.id} className={`tutor-message ${isUser ? 'from-user' : 'from-agent'}`}>
              {!isUser && sender && <img src={sender.avatar} alt="" />}
              <div className="tutor-message-bubble"><div>{message.text}</div><small>{message.timestamp}</small></div>
            </div>
          );
        })}
        {isLoading && <p className="tutor-thinking">{persona.name} is thinking...</p>}
      </div>
      {error && <div className="tutor-error" role="alert">{error}</div>}
      <form onSubmit={handleSend} className="tutor-composer">
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={`Ask ${persona.name} a SAT doubt or Desmos trick...`} aria-label="Ask your SAT tutor" />
        <button type="submit" disabled={isLoading || !input.trim()} className="btn-primary">Send</button>
      </form>
    </section>
  );
}

export default Part5StudioAndAgent;
