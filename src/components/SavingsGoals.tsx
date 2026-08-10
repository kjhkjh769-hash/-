import React, { useState } from 'react';
import { PiggyBank, Plus, Shield, Plane, Laptop, Sparkles, Check, ArrowRight, Trophy, PlusCircle, Coins } from 'lucide-react';
import { SavingsGoal } from '../types';
import { formatKRW, formatKoreanDate } from '../utils/formatters';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onDepositGoal: (goalId: string, amount: number) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({
  goals,
  onAddGoal,
  onDepositGoal,
  onDeleteGoal,
}) => {
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState<number>(100000);

  // Form states for new goal
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState<number>(1000000);
  const [currentAmount, setCurrentAmount] = useState<number>(0);
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [memo, setMemo] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('목표 이름을 입력해 주세요.');
      return;
    }
    if (targetAmount <= 0) {
      alert('목표 금액을 설정해 주세요.');
      return;
    }

    onAddGoal({
      title: title.trim(),
      targetAmount,
      currentAmount,
      targetDate,
      color: 'from-indigo-600 to-blue-600',
      iconName: 'PiggyBank',
      memo: memo.trim() || undefined,
    });

    setIsAddGoalOpen(false);
    setTitle('');
    setTargetAmount(1000000);
    setCurrentAmount(0);
    setMemo('');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (depositGoalId && depositAmount > 0) {
      onDepositGoal(depositGoalId, depositAmount);
      setDepositGoalId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-2.5 py-0.5 rounded-full">
                🎯 사회초년생 시드머니
              </span>
              <span className="text-xs text-slate-300">목돈 모으기 챌린지</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              첫 월급부터 만드는 나와의 약속, 목표 자금 모으기
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              비상금 파킹통장, 여행 자금, 보상 선물 기금 등 목적별로 통장을 나누어 모으면 저축 동기부여가 극대화돼요!
            </p>
          </div>

          <button
            onClick={() => setIsAddGoalOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow transition-all cursor-pointer whitespace-nowrap active:scale-95 flex items-center justify-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>새 목표 챌린지 추가</span>
          </button>
        </div>
      </div>

      {/* Goal Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / (goal.targetAmount || 1)) * 100));
          const isCompleted = pct >= 100;

          return (
            <div
              key={goal.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:border-indigo-300 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <PiggyBank className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug">{goal.title}</h4>
                      <p className="text-[11px] text-slate-500">기한: {formatKoreanDate(goal.targetDate, false)}까지</p>
                    </div>
                  </div>

                  {isCompleted && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-emerald-600" /> 달성!
                    </span>
                  )}
                </div>

                {goal.memo && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-medium">
                    "{goal.memo}"
                  </p>
                )}

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">진행률</span>
                    <span className="font-extrabold text-indigo-600">{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
                    <div
                      className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${
                        isCompleted ? 'from-emerald-500 to-teal-500' : 'from-indigo-600 to-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800">{formatKRW(goal.currentAmount)}</span>
                    <span className="text-slate-400">목표 {formatKRW(goal.targetAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Deposit Quick Action */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setDepositGoalId(goal.id);
                    setDepositAmount(100000);
                  }}
                  className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs py-2 rounded-xl transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>+ 저축금 채우기</span>
                </button>

                <button
                  onClick={() => {
                    if (confirm(`'${goal.title}' 목표를 삭제하시겠습니까?`)) {
                      onDeleteGoal(goal.id);
                    }
                  }}
                  className="text-xs text-slate-400 hover:text-rose-600 font-medium px-2 py-2"
                >
                  삭제
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deposit Modal */}
      {depositGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">목표 계좌에 추가 저축하기</h3>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">저축할 금액 (원)</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="w-full text-right font-extrabold text-lg px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div className="flex gap-1.5 flex-wrap">
                {[50000, 100000, 300000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDepositAmount(amt)}
                    className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg"
                  >
                    +{amt / 10000}만원
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDepositGoalId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow cursor-pointer"
                >
                  저축 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Goal Modal */}
      {isAddGoalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">새 목돈 모으기 챌린지 생성</h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">목표 이름</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 첫 월급 비상금 300만원, 연말 자격증 시험비"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">목표 금액 (원)</label>
                <input
                  type="number"
                  value={targetAmount === 0 ? '' : targetAmount}
                  onChange={(e) => setTargetAmount(Number(e.target.value))}
                  placeholder="1000000"
                  className="w-full text-right font-extrabold text-base px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">현재 모은 금액 (원)</label>
                <input
                  type="number"
                  value={currentAmount === 0 ? '' : currentAmount}
                  onChange={(e) => setCurrentAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-right font-extrabold text-base px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">목표 달성 날짜</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">다짐 / 메모</label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="예: 매월 25일 월급날 10만원씩 우선 송금하기!"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddGoalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow cursor-pointer"
                >
                  챌린지 시작
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
