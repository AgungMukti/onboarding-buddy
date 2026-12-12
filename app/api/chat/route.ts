import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { buildSystemPrompt } from '@/lib/prompt';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash';

    if (!apiKey) {
      return NextResponse.json(
        { reply: 'Maaf, konfigurasi server belum lengkap. Silakan hubungi IT support.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const contents = (messages as { role: string; content: string }[]).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: buildSystemPrompt(),
      },
    });

    const reply = response.text ?? 'Maaf, saya tidak dapat memberikan jawaban saat ini.';

    return NextResponse.json({ reply });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Chat API error:', msg);
    // Pesan khusus jika API key tidak valid
    if (msg.includes('API_KEY_INVALID') || msg.includes('invalid API key') || msg.includes('401') || msg.includes('403')) {
      return NextResponse.json(
        { reply: 'API key Gemini tidak valid. Silakan periksa GEMINI_API_KEY di .env.local.' },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { reply: `Maaf, terjadi kesalahan pada server: ${msg}` },
      { status: 500 }
    );
  }
}
