import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

import fs from 'fs';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client lazily
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  };

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Financial Coach endpoint
  app.post('/api/advice', async (req, res) => {
    try {
      const { prompt, userProfile } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          reply: `[재정 코치] 현재 GEMINI_API_KEY가 설정되지 않아 기본 안내 모드로 제공됩니다.\n\n질문하신 "${prompt}"에 대한 추천 조언:\n• 사회초년생은 실수령액의 30%~50%를 청년도약계좌, 청약저축, 비상금 파킹통장에 선저축하는 것을 추천합니다.`,
        });
      }

      const systemInstruction = `당신은 대한민국 사회초년생(신입사원, 사회 초년생)을 전담하는 친절하고 명쾌한 스마트 자산관리 및 절세 AI 코치입니다.
사용자 정보:
- 이름: ${userProfile?.name || '사용자'}
- 직급/소속: ${userProfile?.jobTitle || '신입사원'}
- 월 실수령액: ${userProfile?.netMonthlySalary || 2800000}원
- 월급날: 매월 ${userProfile?.payDay || 25}일

사용자의 자산 관리, 통장 쪼개기, 적금 비율, 청년 지원 정책(청년도약계좌, 청년 우대형 청약), 연말정산 카드 활용법 질문에 대해 실용적이고 용기를 북돋워주는 다정한 모바일 맞춤 한국어로 가이드를 제공하세요. 이모지와 불렛 포인트를 적절히 사용하여 가독성을 높여주세요.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({ reply: response.text });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      res.status(500).json({ error: 'AI 답변 생성 실패: ' + (err.message || '알 수 없는 오류') });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = fs.existsSync(path.join(__dirname, 'index.html'))
      ? __dirname
      : path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
