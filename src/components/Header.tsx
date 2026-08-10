import React from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Sparkles, Wallet, PiggyBank, BarChart3, ListFilter, ShieldCheck, HelpCircle } from 'lucide-react';
import { getPayDayDDay, formatKRW } from '../utils/formatters';
import { UserProfile } from '../types';

interface HeaderProps {
  currentYearMonth: string;
  onYearMonthChange: (newYearMonth: string) => void;
  userProfile: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAddModal: () => void;
  onOpenProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentYearMonth,
  onYearMonthChange,
  userProfile,
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onOpenProfileModal,
}) => {
  const [year, month] = currentYearMonth.split('-').map(Number);

  const handlePrevMonth = () => {
    const d = new Date(year, month - 2, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    onYearMonthChange(`${y}-${m}`);
  };

  const handleNextMonth = () => {
    const d = new Date(year, month, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    onYearMonthChange(`${y}-${m}`);
  };

  const { daysLeft } = getPayDayDDay(userProfile.payDay);

  const tabs = [
    { id: 'dashboard', label: '대시보드', icon: Wallet },
    { id: 'transactions', label: '가계부 내역', icon: ListFilter },
    { id: 'calendar', label: '달력 보기', icon: CalendarIcon },
    { id: 'budget', label: '고정비&50/30/20', icon: ShieldCheck },
    { id: 'goals', label: '목돈 챌린지', icon: PiggyBank },
    { id: 'analytics', label: '소비 분석', icon: BarChart3 },
    { id: 'ai-coach', label: 'AI 금융코치', icon: Sparkles, badge: 'NEW' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top Banner Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full font-medium border border-indigo-400/30">
            🌱 사회초년생 전용 모드
          </span>
          <span className="text-slate-300 hidden sm:inline">
            월급날 기준 가용 예산과 50/30/20 법칙을 자동으로 관리해 드려요
          </span>
        </div>
        <div className="flex items-center gap-3 font-medium">
          <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
            🎉 월급날 {daysLeft === 0 ? 'D-Day 오늘!' : `D-${daysLeft}`} ({userProfile.payDay}일)
          </span>
          <button
            onClick={onOpenProfileModal}
            className="text-slate-200 hover:text-white underline underline-offset-2 transition-colors cursor-pointer"
          >
            {userProfile.name} ({formatKRW(userProfile.netMonthlySalary, true)})
          </button>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Month Controller */}
        <div className="flex items-center justify-between md:justify-start gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
                사회초년생 가계부
              </h1>
              <p className="text-xs text-slate-500 font-medium">스마트 자산 & 소비 가이드</p>
            </div>
          </div>

          {/* Month Selector */}
          <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200/80">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
              title="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-bold text-slate-800 min-w-[90px] text-center">
              {year}년 {month}월
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
              title="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>내역 등록</span>
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto scrollbar-none border-t border-slate-100">
        <nav className="flex space-x-1 sm:space-x-2 py-2 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
