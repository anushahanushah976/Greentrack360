import React, { useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export function ForestryAssistantDrawer() {
  const { assistantOpen, setAssistantOpen, userPlantedCount, userOffsetTons, language, sites } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hello. Ask me which native tree species fit your region, how carbon offset projections work, or how to interpret soil moisture and NDVI canopy telemetry.',
    },
  ]);

  if (!assistantOpen) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
          context: {
            totalTrees: userPlantedCount,
            totalOffsetKg: Math.round(userOffsetTons * 1000),
            selectedSite: sites[0]?.name,
            language,
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Assistant service returned an error.');
      }

      setMessages((prev) => [...prev, { role: 'model', text: data.reply as string }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to Forestry Assistant.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Best native species for coastal India?',
    'How much CO₂ does a mangrove absorb?',
    'What soil moisture level needs irrigation?',
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Forestry AI Assistant"
    >
      <div className="w-full max-w-md h-full bg-[#FFFFFF] dark:bg-[#121C15] border-l border-[#E2E7DD] dark:border-[#243529] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E2E7DD] dark:border-[#243529] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#1B5E20] dark:text-[#A3E635]" />
            <h2 className="font-display text-base font-bold text-[#141F16] dark:text-[#F2F6F3]">
              Forestry & Carbon Assistant
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close assistant"
            onClick={() => setAssistantOpen(false)}
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                    : 'bg-[#F1F4EE] dark:bg-[#18251C] text-[#141F16] dark:text-[#F2F6F3]'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Analyzing native species & carbon data...</div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#450A0A]/40 p-3 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Starter Prompts */}
        <div className="px-5 py-2 border-t border-[#E2E7DD] dark:border-[#243529] flex flex-wrap gap-1.5">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="text-[11px] px-2.5 py-1.5 rounded-lg border border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-[#3B4A3E] dark:text-[#C5D4C9] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-[#E2E7DD] dark:border-[#243529] flex items-center gap-2"
        >
          <input
            type="text"
            aria-label="Ask Forestry AI Assistant"
            placeholder="Ask about native species or CO₂ offsets..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="w-11 h-11 rounded-xl bg-[#1B5E20] hover:bg-[#144718] disabled:opacity-50 text-white dark:bg-[#84CC16] dark:text-[#0B120D] flex items-center justify-center cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
