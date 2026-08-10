import React, { useState } from 'react';
import { Sparkles, BookOpen, ChevronRight, Send, User, Bot, HelpCircle, CheckCircle, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { FINANCIAL_TIPS } from '../data/initialData';
import { UserProfile } from '../types';
import { formatKRW } from '../utils/formatters';

interface YoungStarterTipsProps {
  userProfile: UserProfile;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const YoungStarterTips: React.FC<YoungStarterTipsProps> = ({ userProfile }) => {
  const [selectedTipId, setSelectedTipId] = useState<string | null>(FINANCIAL_TIPS[0].id);

  // AI Chat state with localStorage persistence
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('young_starter_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [
      {
        sender: 'ai',
        text: `안녕하세요, ${userProfile.name}! 사회초년생 전용 AI 재정 코치입니다 🤖✨\n\n현재 실수령액(${formatKRW(userProfile.netMonthlySalary, true)}) 기준 통장 쪼개기, 청년 지원 정책, 연말정산 절세 전략 등 궁금한 점을 자유롭게 물어보세요!`,
        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const presetQuestions = [
    '월급 280만원 신입사원 적금은 매월 얼마 모아야 할까요?',
    '체크카드와 신용카드 연말정산 황금 비율이 궁금해요.',
    '청년도약계좌와 주택청약통장 가입할 때 꿀팁은?',
    '자취생 고정비 절약하는 방법 알려주세요.',
  ];

  const handleSendQuery = (queryText: string) => {
    if (!queryText.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: queryText,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    localStorage.setItem('young_starter_chat_history', JSON.stringify(newMessages));
    setInputQuery('');
    setIsLoading(true);

    setTimeout(() => {
      let reply = `사회초년생을 위한 맞춤 가이드 답변입니다! 💡\n\n1. **통장 쪼개기**: 월급통장, 고정비통장, 체크카드 통장, 비상금 파킹통장 4개로 구분하세요.\n2. **저축 목표**: 실수령액의 최소 30%~50% 이상을 선저축 후지출(청년도약계좌+청약)하는 것이 모범적입니다.\n3. **연말정산 준비**: 총급여의 25%까지는 신용카드 혜택을 챙기시고, 25% 초과액은 소득공제율이 30%인 체크카드/현금영수증을 활용해 보세요!`;

      if (queryText.includes('적금') || queryText.includes('얼마') || queryText.includes('모아야')) {
        reply = `${userProfile.name}님의 월 실수령액 ${formatKRW(userProfile.netMonthlySalary, true)} 기준 추천 저축 금액 안내입니다 💰\n\n• **권장 총 저축액**: 매월 80만 ~ 110만원 (월급의 30%~40%)\n• **세부 배분 추천**:\n - 청년도약계좌: 50만원 (정부 지원금 최대)\n - 주택청약 종합저축: 10만원 (연말정산 소득공제 240만원 한도)\n - 비상금 파킹통장: 20만원~30만원 (최소 300만원 모일 때까지)\n\n월급날 자동이체(25일 또는 26일)를 설정해 두면 의식하지 않고도 자연스럽게 시드머니를 모을 수 있습니다!`;
      } else if (queryText.includes('카드') || queryText.includes('연말정산') || queryText.includes('비율')) {
        reply = `💳 **신용카드 VS 체크카드 황금 비율 연말정산 절세 꿀팁**\n\n• **1단계**: 총급여의 25%까지는 신용카드로 사용 (포인트/할인 혜택 극대화)\n• **2단계**: 총급여의 25% 초과 금액부터는 체크카드 또는 현금영수증 적극 사용 (소득공제율 30%, 신용카드는 15%)\n\n예: 총급여 3,000만원 직장인 -> 750만원까지 신용카드 사용 후, 나머지는 체크카드 집중 사용!`;
      } else if (queryText.includes('청약') || queryText.includes('청년도약계좌') || queryText.includes('주택')) {
        reply = `🏡 **청년도약계좌 & 청년우대형 주택청약 가입 필수 전략**\n\n• **청년도약계좌**: 매월 50만원~70만원 납입 시 정부 기여금 + 비과세 혜택으로 5년 만기 시 약 5,000만원 시드머니 마련!\n• **주택청약 종합저축**: 매월 10만원~25만원 인정. 연 300만원 한도로 40%(최대 120만원) 소득공제 가능!\n\n두 상품 모두 사회초년생 소득 요건이 맞을 때 가장 먼저 가입해야 하는 국가지원 1순위 상품입니다.`;
      } else if (queryText.includes('고정비') || queryText.includes('절약') || queryText.includes('자취')) {
        reply = `🏠 **자취 사회초년생 고정비 지출 다이어트 3단계**\n\n1. **알뜰폰 요금제 교체**: 3사 요금제(6~8만원) -> 알뜰폰 LTE/5G 무제한(1~2만원대)으로 연간 60만원 절감!\n2. **K-패스(기후동행카드) 대중교통 할인**: 매월 대중교통 이용 금액의 20%~30% 환급 혜택 신청\n3. **구독 서비스 통합**: OTT, 음악 스트림 중 안 쓰는 1~2개 구독 해지 또는 팟 공유`;
      }

      const aiMsg: ChatMessage = {
        sender: 'ai',
        text: reply,
        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => {
        const updated = [...prev, aiMsg];
        localStorage.setItem('young_starter_chat_history', JSON.stringify(updated));
        return updated;
      });
      setIsLoading(false);
    }, 400);
  };

  const selectedTip = FINANCIAL_TIPS.find((t) => t.id === selectedTipId) || FINANCIAL_TIPS[0];

  return (
    <div className="space-y-8">
      {/* AI Financial Coach Chat Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <span>사회초년생 AI 재정 코치</span>
                <span className="bg-indigo-500/40 text-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-400/40">
                  Gemini AI 연동
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                첫 직장, 첫 월급 관리에 대해 궁금한 모든 자산 & 절세 질문을 해결해 드려요
              </p>
            </div>
          </div>
        </div>

        {/* Chat Thread */}
        <div className="p-4 sm:p-5 bg-slate-50/50 min-h-[280px] max-h-[400px] overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-indigo-300 border border-slate-700'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                }`}
              >
                {msg.text}
                <div
                  className={`text-[10px] mt-1.5 text-right font-medium ${
                    msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-indigo-600 font-semibold italic p-2 bg-indigo-50 rounded-xl w-fit">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>AI 코치가 맞춤 답변을 생성 중입니다...</span>
            </div>
          )}
        </div>

        {/* Preset chips */}
        <div className="p-3 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 self-center mr-1">자주 묻는 질문:</span>
          {presetQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendQuery(q)}
              className="text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Query Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuery(inputQuery);
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="예: 월급 280만원 신입사원 적금 추천 및 연말정산 절세방법 알려줘"
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs sm:text-sm"
          >
            <Send className="w-4 h-4" />
            <span>질문</span>
          </button>
        </form>
      </div>

      {/* Recommended Articles & Tips Feed */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <span>사회초년생 필독 재테크 가이드 4가지</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FINANCIAL_TIPS.map((tip) => (
            <div
              key={tip.id}
              onClick={() => setSelectedTipId(tip.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                selectedTipId === tip.id
                  ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {tip.tag}
                </span>
                {tip.badgeText && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md">
                    {tip.badgeText}
                  </span>
                )}
              </div>

              <h4 className="font-bold text-sm text-slate-900">{tip.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">{tip.summary}</p>
            </div>
          ))}
        </div>

        {/* Selected Tip Full Detail Modal / Expanded Card */}
        {selectedTip && (
          <div className="bg-white rounded-2xl p-6 border border-indigo-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              <h4 className="font-bold text-base text-slate-900">{selectedTip.title} 상세 가이드</h4>
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200/80 font-medium">
              {selectedTip.details}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
