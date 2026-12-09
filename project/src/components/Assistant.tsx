import { useEffect, useRef, useState } from 'react';
import { X, Send, Sparkles } from 'lucide-react';
import { getAssistantAnswer } from '../lib/assistant';

interface Msg {
  role: 'user' | 'bot';
  text: string;
  suggestions?: string[];
}

export function Assistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: 'bot',
      text: "Khobranday! I'm your North Bengal travel companion — I can suggest offbeat spots, sample budgets, seasons and itineraries from Kurseong to the Dooars. What are you planning?",
      suggestions: ['Suggest offbeat destinations', 'Plan a 3-day Dooars trip', 'Estimate a Darjeeling budget', 'Places near Siliguri'],
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing, open]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMsgs((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setTyping(true);
    window.setTimeout(() => {
      const answer = getAssistantAnswer(q);
      setMsgs((m) => [...m, { role: 'bot', text: answer.text, suggestions: answer.suggestions }]);
      setTyping(false);
    }, 600);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end bg-charcoal/40 p-0 backdrop-blur-sm sm:p-6" onClick={onClose}>
      <div
        className="glass flex h-[80vh] w-full flex-col overflow-hidden rounded-t-4xl sm:h-[600px] sm:max-w-md sm:rounded-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-forest-600 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display font-bold">Travel Assistant</p>
              <p className="text-xs text-white/70">North Bengal knowledge base</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close assistant" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={scrollRef} className="thin-scroll flex-1 space-y-4 overflow-y-auto bg-cream/60 p-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-clay-sm ${m.role === 'user' ? 'rounded-br-md bg-forest-600 text-white' : 'rounded-bl-md bg-white text-charcoal'}`}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.suggestions && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <button key={s} onClick={() => send(s)} className="chip chip-idle !py-1 !text-[11px]">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="flex gap-1.5 rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-clay-sm">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-sage-400" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-forest-100 bg-white p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about North Bengal…"
            className="input !rounded-full !py-2.5"
          />
          <button type="submit" aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest-600 text-white transition hover:bg-forest-700 disabled:opacity-40" disabled={!input.trim()}>
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
