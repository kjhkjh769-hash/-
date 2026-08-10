import React from 'react';
import { ArrowUpRight, ArrowDownRight, PiggyBank, Wallet, CheckCircle2, AlertCircle, Info, Sparkles } from 'lucide-react';
import { Category, FixedExpense, Transaction, UserProfile } from '../types';
import { formatKRW } from '../utils/formatters';

interface DashboardSummaryProps {
  transactions: Transaction[];
  categories: Category[];
  fixedExpenses: FixedExpense[];
  userProfile: UserProfile;
  currentYearMonth: string;
  onNavigateTab: (tabId: string) => void;
  onOpenAddModal: () => void;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  transactions,
  categories,
  fixedExpenses,
  userProfile,
  currentYearMonth,
  onNavigateTab,
  onOpenAddModal,
}) => {
  // Filter transactions for current month
  const monthlyTransactions = transactions.filter((tx) => tx.date.startsWith(currentYearMonth));

  // Category map for fast lookup
  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Calculate totals
  const totalIncome = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSaving = monthlyTransactions
    .filter((tx) => tx.type === 'saving')
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Calculate 50/30/20 breakdown
  let needsSpent = 0;
  let wantsSpent = 0;
  let savingsSpent = totalSaving;

  monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      const cat = categoryMap.get(tx.categoryId);
      if (cat?.budgetRuleCategory === 'needs') {
        needsSpent += tx.amount;
      } else if (cat?.budgetRuleCategory === 'wants') {
        wantsSpent += tx.amount;
      } else {
        // Default split
        needsSpent += tx.amount * 0.7;
        wantsSpent += tx.amount * 0.3;
      }
    });

  // Target Budget Amounts based on User Salary
  const monthlyBaseSalary = userProfile.netMonthlySalary || 2800000;
  const targetNeeds = (monthlyBaseSalary * (userProfile.ruleRatio.needs || 50)) / 100;
  const targetWants = (monthlyBaseSalary * (userProfile.ruleRatio.wants || 30)) / 100;
  const targetSavings = (monthlyBaseSalary * (userProfile.ruleRatio.savings || 20)) / 100;

  // Active fixed expenses total
  const activeFixedTotal = fixedExpenses
    .filter((f) => f.isActive)
    .reduce((sum, f) => sum + f.amount, 0);

  // Available remaining discretionary money
  const netAvailableBudget = monthlyBaseSalary - activeFixedTotal - totalExpense;

  return (
    <div className="space-y-6">
      {/* Quick Smart Greeting & Summary Alert */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-indigo-500/30 text-indigo-200 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                {userProfile.jobTitle}
              </span>
              <span className="text-slate-300 text-xs">| {currentYearMonth.replace('-', '년 ')}월 현황</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              이번 달 남은 가용 생활비{' '}
              <span className={netAvailableBudget >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                {formatKRW(netAvailableBudget)}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              월 실수령액({formatKRW(monthlyBaseSalary, true)})에서 고정비({formatKRW(activeFixedTotal, true)})를 공제한 순 생활비 예산 중 현재까지 총 {formatKRW(totalExpense, true)}을 지출하셨습니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenAddModal}
              className="bg-white hover:bg-slate-100 text-indigo-900 font-bold text-sm px-4 py-2.5 rounded-xl shadow transition-all cursor-pointer whitespace-nowrap active:scale-95"
            >
              + 지출/수입 쓰기
            </button>
            <button
              onClick={() => onNavigateTab('budget')}
              className="bg-indigo-700/80 hover:bg-indigo-600 text-white font-medium text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-indigo-500/50 transition-all cursor-pointer whitespace-nowrap"
            >
              고정비 조정
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>이번 달 총 수입</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatKRW(totalIncome)}</div>
          <p className="text-xs text-slate-500 mt-1">
            기본 월급 + 부수입/상여금 포함
          </p>
        </div>

        {/* Total Expenses */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>이번 달 총 지출</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatKRW(totalExpense)}</div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
            <span>고정비 {formatKRW(activeFixedTotal, true)}</span>
            <button
              onClick={() => onNavigateTab('transactions')}
              className="text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              상세보기
            </button>
          </div>
        </div>

        {/* Total Savings */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>이번 달 저축 & 투자</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatKRW(totalSaving)}</div>
          <p className="text-xs text-indigo-600 font-medium mt-1">
            월급 대비 저축률 {monthlyBaseSalary > 0 ? Math.round((totalSaving / monthlyBaseSalary) * 100) : 0}%
          </p>
        </div>

        {/* Net Cash Flow */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>월간 순 수지</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl font-bold ${
              totalIncome - totalExpense - totalSaving >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatKRW(totalIncome - totalExpense - totalSaving)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            수입 - 지출 - 저축 잔액
          </p>
        </div>
      </div>

      {/* 50 / 30 / 20 Budget Rule Progress Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                사회초년생 추천 50 / 30 / 20 예산 진행 상황
              </h3>
              <span className="bg-indigo-100 text-indigo-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                스마트 가이드
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              월 실수령액 기준 [필수지출 50% ({formatKRW(targetNeeds, true)})] • [선택지출 30% ({formatKRW(targetWants, true)})] • [저축 20% ({formatKRW(targetSavings, true)})]
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('budget')}
            className="text-xs text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>예산 비율 설정 변경</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Needs Progress (50%) */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                필수 지출 (Needs - 50%)
              </span>
              <span className="font-semibold text-slate-600">
                {formatKRW(needsSpent, true)} / {formatKRW(targetNeeds, true)}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  needsSpent > targetNeeds ? 'bg-rose-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, Math.round((needsSpent / (targetNeeds || 1)) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>월세, 공과금, 식비, 교통 등</span>
              <span className={needsSpent > targetNeeds ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                {Math.round((needsSpent / (targetNeeds || 1)) * 100)}% 소진
              </span>
            </div>
          </div>

          {/* Wants Progress (30%) */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
                선택 지출 (Wants - 30%)
              </span>
              <span className="font-semibold text-slate-600">
                {formatKRW(wantsSpent, true)} / {formatKRW(targetWants, true)}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  wantsSpent > targetWants ? 'bg-rose-500' : 'bg-pink-500'
                }`}
                style={{ width: `${Math.min(100, Math.round((wantsSpent / (targetWants || 1)) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>쇼핑, 문화, 경조사, 취미 등</span>
              <span className={wantsSpent > targetWants ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                {Math.round((wantsSpent / (targetWants || 1)) * 100)}% 소진
              </span>
            </div>
          </div>

          {/* Savings Progress (20%) */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                저축 & 투자 (Savings - 20%)
              </span>
              <span className="font-semibold text-slate-600">
                {formatKRW(savingsSpent, true)} / {formatKRW(targetSavings, true)}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((savingsSpent / (targetSavings || 1)) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>적금, 청약, 비상금 등</span>
              <span className="text-emerald-700 font-bold">
                달성률 {Math.round((savingsSpent / (targetSavings || 1)) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
