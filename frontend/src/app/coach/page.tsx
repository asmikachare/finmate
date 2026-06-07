'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { sendCoachMessage, getTransactionSummary, getSettings } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const STARTERS = [
  'Am I on track with my budget this week?',
  'How can I save more money as a student?',
  'What should I prioritize: emergency fund or paying off debt?',
  'Give me tips for reducing my food spending.',
];

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm FinMate Coach 👋 I can help you navigate your budget, set financial priorities, and build better money habits. What's on your mind?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState({
    weeklyIncome: 500,
    needsSpent: 0,
    wantsSpent: 0,
    savingsSpent: 0,
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadContext() {
      try {
        const [summary, settings] = await Promise.all([
          getTransactionSummary(),
          getSettings(),
        ]);
        setContext({
          weeklyIncome: settings.weeklyIncome,
          needsSpent: summary.needs,
          wantsSpent: summary.wants,
          savingsSpent: summary.savings,
        });
      } catch (_) {}
    }
    loadContext();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const { reply } = await sendCoachMessage(text, context);
      setMessages(m => [...m, { role: 'assistant', content: reply }]);
    } catch (_) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: 'Sorry, I had trouble connecting. Please make sure the backend is running.',
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      animate="show"
      className="flex flex-col h-[calc(100vh-4rem)] max-h-[800px] space-y-4"
    >
      {/* Header */}
      <motion.div variants={fade}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 border border-[#10b981]/30 flex items-center justify-center">
            <Sparkles size={20} className="text-[#10b981]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Coach</h1>
            <p className="text-gray-400 text-sm">Powered by Claude · knows your budget context</p>
          </div>
        </div>
      </motion.div>

      {/* Chat area */}
      <motion.div
        variants={fade}
        className="flex-1 bg-[#111827] border border-[#1f2937] rounded-2xl overflow-hidden flex flex-col"
      >
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs ${
                  msg.role === 'user'
                    ? 'bg-[#10b981] text-white'
                    : 'bg-[#1f2937] text-[#10b981]'
                }`}
              >
                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#10b981] text-white rounded-tr-sm'
                    : 'bg-[#1f2937] text-gray-200 rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#1f2937] flex items-center justify-center">
                <Bot size={14} className="text-[#10b981]" />
              </div>
              <div className="bg-[#1f2937] px-4 py-3 rounded-2xl rounded-tl-sm">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-[#10b981] rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Starter prompts */}
        {messages.length === 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {STARTERS.map(s => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-xs bg-[#1f2937] hover:bg-[#374151] text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-[#1f2937]">
          <form
            onSubmit={e => { e.preventDefault(); send(input); }}
            className="flex gap-3"
          >
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask me anything about your finances…"
              className="flex-1 bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none transition"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-[#10b981] hover:bg-[#059669] disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
