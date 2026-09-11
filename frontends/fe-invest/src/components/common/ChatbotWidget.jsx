import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, Send, X, ChevronDown } from 'lucide-react';

const GREEN = '#006233';
const GREEN_DIM = 'rgba(0,98,51,0.55)';
const BG_MAIN = 'rgba(7,11,20,0.97)';
const BORDER_1 = 'rgba(255,255,255,0.09)';
const BORDER_GREEN = 'rgba(0,98,51,0.28)';
/** Same pattern as mvp/frontend: prefer same-origin /rag (Vite proxy) over hard-coded gateway. */
function resolveRagWsUrl() {
  if (import.meta.env.VITE_RAG_WS_URL) return import.meta.env.VITE_RAG_WS_URL;
  const api = (import.meta.env.VITE_RAG_API_URL || '/rag').replace(/\/$/, '');
  if (/^https?:\/\//i.test(api)) {
    return `${api.replace(/^http/i, 'ws')}/chat/stream`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.host}${api}/chat/stream`;
}

const SUGGESTIONS = [
  'Quels sont les secteurs prioritaires ?',
  'Quelles incitations sont disponibles ?',
  'Quels documents sont disponibles ?',
  'Comment investir au Maroc ?',
];

function Bubble({ message }) {
  const isBot = message.from === 'bot';
  return (
    <div className={`flex items-start gap-2.5 ${isBot ? '' : 'flex-row-reverse'}`}>
      {isBot && (
        <div
          className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5"
          style={{ background: 'rgba(0,98,51,0.1)', border: `1px solid ${BORDER_GREEN}` }}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: GREEN }} strokeWidth={2} />
        </div>
      )}
      <div
        className="max-w-[82%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap"
        style={{
          borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
          background: isBot ? 'rgba(255,255,255,0.05)' : 'rgba(0,98,51,0.12)',
          border: `1px solid ${isBot ? BORDER_1 : BORDER_GREEN}`,
          color: isBot ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.88)',
          fontFamily: "'DM Sans',sans-serif",
          fontWeight: 300,
        }}
      >
        {message.text || (message.isStreaming ? (
          <span className="inline-flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="typing-dot w-1.5 h-1.5 rounded-full block" style={{ background: 'rgba(255,255,255,0.35)' }} />
            ))}
          </span>
        ) : '')}
      </div>
    </div>
  );
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: "Bonjour. Je suis l'assistant Invest Morocco. Posez votre question sur l'investissement au Maroc et je repondrai a partir des documents indexes.",
    },
  ]);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);
  const streamingTimeoutRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => () => {
    if (streamingTimeoutRef.current) clearTimeout(streamingTimeoutRef.current);
    socketRef.current?.close();
  }, []);

  async function ensureSocket() {
    if (socketRef.current?.readyState === WebSocket.OPEN) return socketRef.current;

    if (socketRef.current?.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve, reject) => {
        const started = Date.now();
        const timer = setInterval(() => {
          if (socketRef.current?.readyState === WebSocket.OPEN) {
            clearInterval(timer);
            resolve(socketRef.current);
          } else if (!socketRef.current || socketRef.current.readyState === WebSocket.CLOSED) {
            clearInterval(timer);
            reject(new Error('Connection failed'));
          } else if (Date.now() - started > 8000) {
            clearInterval(timer);
            reject(new Error('Connection timeout'));
          }
        }, 50);
      });
    }

    const socket = new WebSocket(resolveRagWsUrl());
    socketRef.current = socket;

    return new Promise((resolve, reject) => {
      socket.onopen = () => resolve(socket);
      socket.onerror = () => reject(new Error('WebSocket connection error'));
      socket.onclose = () => {
        socketRef.current = null;
      };
      socket.onmessage = (event) => {
        setTyping(false);
        if (streamingTimeoutRef.current) clearTimeout(streamingTimeoutRef.current);
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (!last || last.from !== 'bot') return prev;
          return [...prev.slice(0, -1), { ...last, text: `${last.text}${event.data || ''}`, isStreaming: true }];
        });
        streamingTimeoutRef.current = setTimeout(() => {
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            if (!last || last.from !== 'bot') return prev;
            return [...prev.slice(0, -1), { ...last, isStreaming: false }];
          });
        }, 450);
      };
    });
  }

  async function sendMessage(text) {
    const question = text.trim();
    if (!question || typing) return;

    setMessages((prev) => [
      ...prev,
      { from: 'user', text: question },
      { from: 'bot', text: '', isStreaming: true },
    ]);
    setInput('');
    setTyping(true);

    try {
      const socket = await ensureSocket();
      socket.send(JSON.stringify({ text: question, rag: true }));
    } catch {
      setTyping(false);
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        const fallback = {
          from: 'bot',
          text: "L'assistant est temporairement indisponible. Verifiez le service RAG puis reessayez.",
        };
        if (last?.from === 'bot' && !last.text) {
          next[next.length - 1] = fallback;
          return next;
        }
        return [...next, fallback];
      });
    }
  }

  return (
    <>
      <style>{`
        @keyframes chat-scale-in {
          from { opacity: 0; transform: scale(0.88) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0px); }
        }
        @keyframes dot-bounce {
          0%,80%,100% { transform: translateY(0); }
          40% { transform: translateY(-4px); }
        }
        .typing-dot { animation: dot-bounce 1.2s infinite; }
        .typing-dot:nth-child(2) { animation-delay: 0.15s; }
        .typing-dot:nth-child(3) { animation-delay: 0.3s; }
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>

      <div className="fixed z-40 flex flex-col items-end gap-3" style={{ bottom: 28, right: 20 }}>
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 340 }}
              className="flex flex-col overflow-hidden"
              style={{
                width: 'clamp(320px, 90vw, 400px)',
                maxHeight: 'clamp(480px, 70dvh, 540px)',
                background: BG_MAIN,
                border: `1px solid ${BORDER_1}`,
                borderRadius: 20,
                boxShadow: '0 24px 64px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(255,255,255,0.04)',
                backdropFilter: 'blur(28px)',
              }}
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 shrink-0" style={{ borderBottom: `1px solid ${BORDER_1}` }}>
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(0,98,51,0.1)', border: `1px solid ${BORDER_GREEN}` }}
                  >
                    <Bot className="w-4.5 h-4.5" style={{ color: GREEN }} strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="font-semibold truncate leading-tight"
                      style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, color: 'rgba(255,255,255,0.92)' }}
                    >
                      Assistant Invest Morocco
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#4ade80' }} />
                      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: GREEN_DIM, letterSpacing: '0.03em' }}>
                        Base documentaire indexee
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-150 focus:outline-none"
                  style={{ color: 'rgba(255,255,255,0.4)', background: 'transparent' }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget;
                    el.style.background = 'rgba(255,255,255,0.08)';
                    el.style.color = 'rgba(255,255,255,0.75)';
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget;
                    el.style.background = 'transparent';
                    el.style.color = 'rgba(255,255,255,0.4)';
                  }}
                  aria-label="Fermer le chat"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto chat-scroll px-4 py-4 flex flex-col gap-3" style={{ minHeight: 0 }}>
                {messages.map((message, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                    <Bubble message={message} />
                  </motion.div>
                ))}

                <div ref={bottomRef} />
              </div>

              {messages.length <= 1 && (
                <div className="px-4 pb-3 flex flex-wrap gap-1.5 shrink-0" style={{ borderTop: `1px solid ${BORDER_1}`, paddingTop: 12 }}>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendMessage(s)}
                      className="px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-150 focus:outline-none"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: `1px solid ${BORDER_1}`,
                        color: 'rgba(255,255,255,0.58)',
                        fontFamily: "'DM Sans',sans-serif",
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget;
                        el.style.background = 'rgba(0,98,51,0.1)';
                        el.style.borderColor = BORDER_GREEN;
                        el.style.color = GREEN;
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget;
                        el.style.background = 'rgba(255,255,255,0.04)';
                        el.style.borderColor = BORDER_1;
                        el.style.color = 'rgba(255,255,255,0.58)';
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="px-4 pb-4 pt-2 shrink-0">
                <div
                  className="flex items-center gap-2 rounded-2xl px-4 py-2.5 transition-all duration-200"
                  style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER_1}` }}
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                    placeholder="Posez une question..."
                    className="flex-1 min-w-0 bg-transparent text-white text-[13px] outline-none"
                    style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 300 }}
                  />
                  <button
                    type="button"
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim() || typing}
                    className="shrink-0 w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-150 focus:outline-none disabled:opacity-40"
                    style={{
                      background: input.trim() ? `linear-gradient(135deg, ${GREEN}, #a07820)` : 'rgba(255,255,255,0.06)',
                      color: input.trim() ? '#0a0d14' : 'rgba(255,255,255,0.35)',
                    }}
                    aria-label="Envoyer"
                  >
                    <Send className="w-3 h-3" strokeWidth={2.5} />
                  </button>
                </div>
                <p
                  className="text-center mt-2"
                  style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.04em' }}
                >
                  Reponses basees sur la base documentaire admin
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006233]/50 rounded-full"
          style={{
            width: 56,
            height: 56,
            background: open ? 'rgba(7,11,20,0.95)' : 'linear-gradient(145deg, rgba(0,98,51,0.18), rgba(0,98,51,0.12))',
            border: `1.5px solid ${open ? BORDER_1 : BORDER_GREEN}`,
            backdropFilter: 'blur(20px)',
            boxShadow: open ? 'none' : '0 8px 28px rgba(0,98,51,0.2), 0 2px 8px rgba(0,0,0,0.4)',
          }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
          aria-label={open ? "Fermer l'assistant" : "Ouvrir l'assistant Invest Morocco"}
          aria-expanded={open}
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-5 h-5" style={{ color: 'rgba(255,255,255,0.55)' }} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center"
              >
                <Bot className="w-5 h-5" style={{ color: GREEN }} strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
          {!open && (
            <span
              className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full flex items-center justify-center"
              style={{ background: GREEN }}
              aria-hidden
            >
              <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: GREEN }} />
            </span>
          )}
        </motion.button>
      </div>
    </>
  );
}