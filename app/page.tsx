'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

const SUGGESTED_QUESTIONS = [
  'Apa saja benefit karyawan baru?',
  'Bagaimana cara mengajukan cuti?',
  'Berapa hari cuti tahunan?',
  'Apakah ada tunjangan kesehatan?',
  'Bagaimana jika ada kendala IT?',
  'Apa sistem jam kerja perusahaan?',
  'Bagaimana sistem evaluasi kinerja?',
  'Apa visi perusahaan PT Maju Jaya Digital?',
  'Berapa gaji karyawan baru?',
  'Apakah ada bonus tahunan?',
];

// Checklist per minggu dari Onboarding SOP
const WEEKLY_CHECKLIST: Record<number, { title: string; items: string[] }> = {
  1: {
    title: 'Minggu 1 — Orientasi',
    items: [
      'Perkenalan dengan tim dan mentor',
      'Setup email dan akses sistem internal',
      'Pengenalan visi, misi, dan struktur organisasi',
    ],
  },
  2: {
    title: 'Minggu 2 — Pelatihan',
    items: [
      'Training penggunaan tools internal',
      'Observasi workflow tim',
      'Mulai mengerjakan task kecil',
    ],
  },
  3: {
    title: 'Minggu 3 — Implementasi',
    items: [
      'Mengambil tanggung jawab project kecil',
      'Feedback mingguan dengan mentor',
    ],
  },
  4: {
    title: 'Minggu 4 — Evaluasi',
    items: [
      'Review performa awal',
      'Diskusi pengembangan karier',
      'Penetapan target 3 bulan ke depan',
    ],
  },
};

const INITIAL_MESSAGES: Message[] = [
  {
    role: 'bot',
    content:
      'Halo! Selamat datang di Onboarding Buddy 👋 Saya siap membantu menjawab pertanyaan seputar kebijakan, prosedur, dan panduan perusahaan PT Maju Jaya Digital. Silakan tanyakan apa saja!',
  },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showWeekPicker, setShowWeekPicker] = useState(false);
  // Track checked items: key = "week-index"
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage: Message = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const history = updatedMessages.map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.reply ?? 'Terjadi kesalahan. Silakan coba lagi.');
      } else {
        setMessages((prev) => [...prev, { role: 'bot', content: data.reply }]);
      }
    } catch {
      setError('Gagal terhubung ke server. Periksa koneksi Anda atau hubungi HR / Slack #it-support.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSelectWeek(week: number) {
    setShowWeekPicker(false);
    const data = WEEKLY_CHECKLIST[week];
    // Tampilkan sebagai pesan user lalu langsung balas bot dengan checklist
    const userMsg: Message = { role: 'user', content: `Saya di minggu ke-${week}` };
    const checklistText =
      `📋 **${data.title}**\n\nBerikut checklist onboarding kamu:\n` +
      data.items.map((item, i) => `${i + 1}. ${item}`).join('\n') +
      `\n\nTandai item yang sudah selesai di bawah ya! Semangat! 💪`;
    const botMsg: Message = { role: 'bot', content: checklistText };
    setMessages((prev) => [...prev, userMsg, botMsg]);
  }

  function toggleCheck(week: number, index: number) {
    const key = `${week}-${index}`;
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  // Detect if a bot message is a checklist message and which week it belongs to
  function getWeekFromChecklist(content: string): number | null {
    for (const [w, data] of Object.entries(WEEKLY_CHECKLIST)) {
      if (content.includes(data.title)) return Number(w);
    }
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-4 shadow-md">
        <h1 className="text-2xl font-bold tracking-tight">🤝 Onboarding Buddy</h1>
        <p className="text-sm text-blue-100 mt-0.5">Asisten onboarding PT Maju Jaya Digital</p>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => {
          const week = msg.role === 'bot' ? getWeekFromChecklist(msg.content) : null;
          const isChecklist = week !== null;

          return (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {isChecklist && week !== null ? (
                // Render checklist bubble dengan checkbox interaktif
                <div className="max-w-[80%] bg-white border border-indigo-200 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm">
                  <p className="font-semibold text-indigo-700 text-sm mb-3">
                    📋 {WEEKLY_CHECKLIST[week].title}
                  </p>
                  <ul className="space-y-2 mb-3">
                    {WEEKLY_CHECKLIST[week].items.map((item, idx) => {
                      const key = `${week}-${idx}`;
                      const done = !!checked[key];
                      return (
                        <li key={idx} className="flex items-start gap-2 cursor-pointer" onClick={() => toggleCheck(week, idx)}>
                          <span className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${done ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}`}>
                            {done && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </span>
                          <span className={`text-sm leading-relaxed ${done ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                            {item}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-xs text-gray-400">Klik item untuk menandai selesai. Semangat! 💪</p>
                </div>
              ) : (
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-gray-500 shadow-sm italic">
              sedang mengetik...
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-2 text-sm text-red-700 max-w-[80%]">
              ⚠️ {error}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* Week picker modal */}
      {showWeekPicker && (
        <div className="fixed inset-0 bg-black/30 flex items-end sm:items-center justify-center z-50" onClick={() => setShowWeekPicker(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 mb-4 sm:mb-0 p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-semibold text-gray-800 text-base mb-1">Saya di minggu ke-berapa?</h2>
            <p className="text-xs text-gray-500 mb-4">Pilih minggu untuk melihat checklist onboarding kamu</p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(WEEKLY_CHECKLIST).map(([w, data]) => (
                <button
                  key={w}
                  onClick={() => handleSelectWeek(Number(w))}
                  className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl px-4 py-3 text-left transition-colors"
                >
                  <p className="font-semibold text-indigo-700 text-sm">Minggu {w}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{data.title.split('—')[1]?.trim()}</p>
                </button>
              ))}
            </div>
            <button onClick={() => setShowWeekPicker(false)} className="mt-4 w-full text-sm text-gray-400 hover:text-gray-600">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <footer className="bg-white border-t border-gray-200 px-4 py-3">
        {/* Suggested questions + checklist button */}
        <div className="flex gap-2 flex-wrap max-w-3xl mx-auto mb-2">
          <button
            onClick={() => setShowWeekPicker(true)}
            disabled={loading}
            className="text-xs bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-full px-3 py-1 transition-colors duration-150 whitespace-nowrap font-medium"
          >
            📋 Saya di minggu ke-berapa?
          </button>
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => { setInput(q); }}
              disabled={loading}
              className="text-xs bg-blue-50 hover:bg-blue-100 disabled:opacity-50 text-blue-700 border border-blue-200 rounded-full px-3 py-1 transition-colors duration-150 whitespace-nowrap"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-end max-w-3xl mx-auto">
          <textarea
            className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32"
            rows={1}
            placeholder="Ketik pertanyaan Anda..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors duration-150"
          >
            Kirim
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          Tekan Enter untuk kirim · Shift+Enter untuk baris baru
        </p>
      </footer>
    </div>
  );
}
