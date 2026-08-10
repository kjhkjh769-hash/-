import React, { useState } from 'react';
import { ShieldCheck, Plus, Trash2, Edit2, Sparkles, Check, AlertCircle, Info, Calculator, CreditCard, RefreshCw } from 'lucide-react';
import { Category, FixedExpense, PaymentMethod, UserProfile } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { formatKRW } from '../utils/formatters';

interface BudgetAndFixedExpenseProps {
  userProfile: UserProfile;
  onUpdateUserProfile: (updated: UserProfile) => void;
  fixedExpenses: FixedExpense[];
  categories: Category[];
  onAddFixedExpense: (fixed: Omit<FixedExpense, 'id'>) => void;
  onToggleFixedExpense: (id: string) => void;
  onDeleteFixedExpense: (id: string) => void;
}

export const BudgetAndFixedExpense: React.FC<BudgetAndFixedExpenseProps> = ({
  userProfile,
  onUpdateUserProfile,
  fixedExpenses,
  categories,
  onAddFixedExpense,
  onToggleFixedExpense,
  onDeleteFixedExpense,
}) => {
  // Form states for profile/salary adjustment
  const [netMonthlySalary, setNetMonthlySalary] = useState(userProfile.netMonthlySalary);
  const [payDay, setPayDay] = useState(userProfile.payDay);
  const [needsRatio, setNeedsRatio] = useState(userProfile.ruleRatio.needs);
  const [wantsRatio, setWantsRatio] = useState(userProfile.ruleRatio.wants);
  const [savingsRatio, setSavingsRatio] = useState(userProfile.ruleRatio.savings);

  // Fixed Expense modal form state
  const [isAddFixedOpen, setIsAddFixedOpen] = useState(false);
  const [fixedName, setFixedName] = useState('');
  const [fixedAmount, setFixedAmount] = useState<number>(0);
  const [fixedCategoryId, setFixedCategoryId] = useState(categories[0]?.id || '');
  const [fixedPayDay, setFixedPayDay] = useState<number>(25);
  const [fixedPaymentMethod, setFixedPaymentMethod] = useState<PaymentMethod>('계좌이체');
  const [fixedMemo, setFixedMemo] = useState('');

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Sum of active fixed expenses
  const activeFixedTotal = fixedExpenses
    .filter((f) => f.isActive)
    .reduce((sum, f) => sum + f.amount, 0);

  // Available discretionary budget
  const netDiscretionaryBudget = netMonthlySalary - activeFixedTotal;

  // Handle ratio update
  const handleSaveRatioAndSalary = () => {
    if (needsRatio + wantsRatio + savingsRatio !== 100) {
      alert('세 항목의 비율 합계는 정확히 100%이어야 합니다.');
      return;
    }

    onUpdateUserProfile({
      ...userProfile,
      netMonthlySalary,
      payDay,
      ruleRatio: {
        needs: needsRatio,
        wants: wantsRatio,
        savings: savingsRatio,
      },
    });

    alert('월급 및 예산 비율 설정이 성공적으로 저장되었습니다!');
  };

  // Add fixed expense submit
  const handleAddFixedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fixedName.trim()) {
      alert('고정비 이름을 입력해 주세요.');
      return;
    }
    if (fixedAmount <= 0) {
      alert('금액을 1원 이상 입력해 주세요.');
      return;
    }

    onAddFixedExpense({
      name: fixedName.trim(),
      amount: fixedAmount,
      categoryId: fixedCategoryId,
      payDay: fixedPayDay,
      paymentMethod: fixedPaymentMethod,
      isActive: true,
      memo: fixedMemo.trim() || undefined,
    });

    setIsAddFixedOpen(false);
    setFixedName('');
    setFixedAmount(0);
    setFixedMemo('');
  };

  const paymentMethods: PaymentMethod[] = [
    '계좌이체',
    '체크카드',
    '신용카드',
    '카카오페이/네이버페이',
    '청년동행카드/복지포인트',
  ];

  return (
    <div className="space-y-6">
      {/* Overview Calculator Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                월급 & 고정비 자동 계산기
              </h3>
              <p className="text-xs text-slate-500">
                월급날 통장을 스쳐가는 고정비를 먼저 빼면 가용 예산이 정확해져요!
              </p>
            </div>
          </div>
          <button
            onClick={handleSaveRatioAndSalary}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer shadow active:scale-95 flex items-center gap-1"
          >
            <Check className="w-4 h-4" />
            <span>설정 저장</span>
          </button>
        </div>

        {/* Form Grid for Monthly Base Salary & Payday */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              월 실수령액 (통장에 들어오는 내 돈)
            </label>
            <div className="relative">
              <input
                type="number"
                value={netMonthlySalary}
                onChange={(e) => setNetMonthlySalary(Number(e.target.value))}
                className="w-full text-right font-extrabold text-lg px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                ₩
              </span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              = {formatKRW(netMonthlySalary, true)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              월급날 (매월 몇 일인가요?)
            </label>
            <select
              value={payDay}
              onChange={(e) => setPayDay(Number(e.target.value))}
              className="w-full font-bold text-sm px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>
                  매월 {day}일
                </option>
              ))}
            </select>
            <span className="text-[11px] text-indigo-600 font-semibold mt-1 block">
              다음 월급날까지 예산 자동 카운트다운
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              등록된 매월 총 고정비 합계
            </label>
            <div className="text-lg font-extrabold text-rose-600 px-3 py-2 bg-rose-50 rounded-xl border border-rose-200">
              {formatKRW(activeFixedTotal)}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              실수령액의 {Math.round((activeFixedTotal / (netMonthlySalary || 1)) * 100)}% 차감됨
            </span>
          </div>
        </div>

        {/* Calculated Result Ribbon */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div>
            <span className="text-xs text-emerald-100 font-semibold">
              실수령액({formatKRW(netMonthlySalary, true)}) - 고정비({formatKRW(activeFixedTotal, true)}) =
            </span>
            <h4 className="text-xl sm:text-2xl font-black">
              순 가용 생활 예산: {formatKRW(netDiscretionaryBudget)}
            </h4>
          </div>
          <div className="text-xs bg-white/20 backdrop-blur-xs px-3 py-2 rounded-lg font-medium border border-white/30 text-emerald-50">
            💡 한 달(30일) 기준 하루 가용 생활비는 약{' '}
            <strong>{formatKRW(Math.floor(netDiscretionaryBudget / 30))}</strong> 입니다.
          </div>
        </div>
      </div>

      {/* 50 / 30 / 20 Custom Ratio Calculator */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              50 / 30 / 20 법칙 나만의 예산 비율 설정
            </h3>
            <p className="text-xs text-slate-500">
              사회 초년생 권장 비율: 필수 50% + 선택 30% + 저축 20% = 총 100%
            </p>
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              needsRatio + wantsRatio + savingsRatio === 100
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            합계 {needsRatio + wantsRatio + savingsRatio}%
          </span>
        </div>

        {/* Sliders / Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Needs */}
          <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-900">
              <span>필수 지출 (Needs)</span>
              <span>{needsRatio}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              value={needsRatio}
              onChange={(e) => setNeedsRatio(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
            <div className="text-sm font-extrabold text-amber-900">
              목표: {formatKRW((netMonthlySalary * needsRatio) / 100)}
            </div>
            <p className="text-[11px] text-amber-700">월세, 공과금, 식비, 교통, 통신 등 필수 생활비</p>
          </div>

          {/* Wants */}
          <div className="p-4 bg-pink-50/60 rounded-xl border border-pink-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-pink-900">
              <span>선택 지출 (Wants)</span>
              <span>{wantsRatio}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              value={wantsRatio}
              onChange={(e) => setWantsRatio(Number(e.target.value))}
              className="w-full accent-pink-600"
            />
            <div className="text-sm font-extrabold text-pink-900">
              목표: {formatKRW((netMonthlySalary * wantsRatio) / 100)}
            </div>
            <p className="text-[11px] text-pink-700">쇼핑, 외식, 문화, 여행, 경조사, 취미 등</p>
          </div>

          {/* Savings */}
          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
              <span>저축 & 투자 (Savings)</span>
              <span>{savingsRatio}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={savingsRatio}
              onChange={(e) => setSavingsRatio(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="text-sm font-extrabold text-emerald-900">
              목표: {formatKRW((netMonthlySalary * savingsRatio) / 100)}
            </div>
            <p className="text-[11px] text-emerald-700">청년도약계좌, 주택청약, 비상금 파킹통장 등</p>
          </div>
        </div>
      </div>

      {/* Fixed Expenses List Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              매월 나가는 고정비 목록 관리 ({fixedExpenses.length}건)
            </h3>
            <p className="text-xs text-slate-500">
              월세, 통신비, 자동이체 적금, 구독료 등 숨어있는 정기 출금을 빠짐없이 등록하세요
            </p>
          </div>

          <button
            onClick={() => setIsAddFixedOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer shadow active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>고정비 항목 추가</span>
          </button>
        </div>

        {/* List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {fixedExpenses.map((fixed) => {
            const cat = categoryMap.get(fixed.categoryId);
            return (
              <div
                key={fixed.id}
                className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  fixed.isActive
                    ? 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
                    : 'bg-slate-50/60 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      cat?.color || 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <CategoryIcon name={cat?.iconName || 'HelpCircle'} className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">{fixed.name}</h4>
                      <span className="text-[10px] bg-slate-100 font-semibold px-1.5 py-0.2 rounded text-slate-600">
                        매월 {fixed.payDay}일
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                      {cat?.name} • {fixed.paymentMethod} {fixed.memo && `(${fixed.memo})`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right">
                  <div>
                    <div className="font-extrabold text-sm text-rose-600">{formatKRW(fixed.amount)}</div>
                    <button
                      onClick={() => onToggleFixedExpense(fixed.id)}
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded cursor-pointer ${
                        fixed.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {fixed.isActive ? '적용중' : '일시정지'}
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`'${fixed.name}' 고정비를 삭제하시겠습니까?`)) {
                        onDeleteFixedExpense(fixed.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Fixed Expense Modal */}
      {isAddFixedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">새 고정비 등록</h3>

            <form onSubmit={handleAddFixedSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">고정비 이름</label>
                <input
                  type="text"
                  value={fixedName}
                  onChange={(e) => setFixedName(e.target.value)}
                  placeholder="예: 청년 안심 주택 월세, 알뜰폰, OTT 구독"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">매월 출금 금액 (원)</label>
                <input
                  type="number"
                  value={fixedAmount === 0 ? '' : fixedAmount}
                  onChange={(e) => setFixedAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-right font-extrabold text-base px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">카테고리</label>
                  <select
                    value={fixedCategoryId}
                    onChange={(e) => setFixedCategoryId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">매월 출금일</label>
                  <select
                    value={fixedPayDay}
                    onChange={(e) => setFixedPayDay(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        매월 {d}일
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">결제 / 출금 방식</label>
                <select
                  value={fixedPaymentMethod}
                  onChange={(e) => setFixedPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">메모 (선택사항)</label>
                <input
                  type="text"
                  value={fixedMemo}
                  onChange={(e) => setFixedMemo(e.target.value)}
                  placeholder="예: 청년월세 지원금 차감 전"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddFixedOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow cursor-pointer"
                >
                  고정비 저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
