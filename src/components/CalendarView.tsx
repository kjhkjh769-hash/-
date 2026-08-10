import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, X, Utensils } from 'lucide-react';
import { Category, Transaction } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { formatKRW, formatKoreanDate, getDaysInMonth } from '../utils/formatters';

interface CalendarViewProps {
  transactions: Transaction[];
  categories: Category[];
  currentYearMonth: string;
  onOpenAddModalWithDate: (dateStr: string) => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  transactions,
  categories,
  currentYearMonth,
  onOpenAddModalWithDate,
  onEditTransaction,
}) => {
  const [selectedDayDateStr, setSelectedDayDateStr] = useState<string | null>(null);

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  const [yearStr, monthStr] = currentYearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  const daysInMonth = getDaysInMonth(currentYearMonth);
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 = Sun, 6 = Sat

  // Group transactions for current month by date string (YYYY-MM-DD)
  const txByDate: { [dateStr: string]: Transaction[] } = {};
  transactions
    .filter((tx) => tx.date.startsWith(currentYearMonth))
    .forEach((tx) => {
      if (!txByDate[tx.date]) txByDate[tx.date] = [];
      txByDate[tx.date].push(tx);
    });

  // Calendar matrix calculation
  const calendarCells: Array<{ dayNum: number | null; dateStr: string }> = [];
  
  // Padding cells before first day
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarCells.push({ dayNum: null, dateStr: '' });
  }

  // Days of current month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayPadded = String(day).padStart(2, '0');
    const dateStr = `${currentYearMonth}-${dayPadded}`;
    calendarCells.push({ dayNum: day, dateStr });
  }

  const selectedDayItems = selectedDayDateStr ? txByDate[selectedDayDateStr] || [] : [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-2xs space-y-4">
        {/* Calendar Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{year}년 {month}월 가계부 달력</h3>
              <p className="text-xs text-slate-500">날짜별 일일 수입/지출을 한눈에 확인하세요</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> 수입
            </span>
            <span className="flex items-center gap-1 text-rose-600">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> 지출
            </span>
          </div>
        </div>

        {/* Days of Week Header Grid */}
        <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-500 py-1 border-b border-slate-100">
          <span className="text-rose-500">일</span>
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span className="text-blue-500">토</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {calendarCells.map((cell, idx) => {
            if (!cell.dayNum) {
              return <div key={`empty-${idx}`} className="h-20 sm:h-28 bg-slate-50/40 rounded-xl" />;
            }

            const dayTxList = txByDate[cell.dateStr] || [];
            const dayExpense = dayTxList
              .filter((t) => t.type === 'expense')
              .reduce((s, t) => s + t.amount, 0);
            const dayIncome = dayTxList
              .filter((t) => t.type === 'income')
              .reduce((s, t) => s + t.amount, 0);

            const isSelected = selectedDayDateStr === cell.dateStr;
            const isSunday = (idx % 7) === 0;
            const isSaturday = (idx % 7) === 6;

            return (
              <button
                key={cell.dateStr}
                onClick={() => setSelectedDayDateStr(cell.dateStr)}
                className={`h-20 sm:h-28 rounded-xl p-1.5 sm:p-2 text-left border transition-all flex flex-col justify-between cursor-pointer group ${
                  isSelected
                    ? 'ring-2 ring-indigo-600 bg-indigo-50/50 border-indigo-300 shadow-2xs'
                    : dayTxList.length > 0
                    ? 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-2xs'
                    : 'bg-slate-50/30 border-slate-100 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isSunday ? 'text-rose-600' : isSaturday ? 'text-blue-600' : 'text-slate-800'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  {dayTxList.length > 0 && (
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1 rounded">
                      {dayTxList.length}건
                    </span>
                  )}
                </div>

                {/* Daily totals */}
                <div className="space-y-0.5 overflow-hidden text-[10px] sm:text-xs font-bold">
                  {dayIncome > 0 && (
                    <div className="text-emerald-600 truncate bg-emerald-50 px-1 py-0.2 rounded">
                      +{formatKRW(dayIncome, true)}
                    </div>
                  )}
                  {dayExpense > 0 && (
                    <div className="text-rose-600 truncate bg-rose-50 px-1 py-0.2 rounded">
                      -{formatKRW(dayExpense, true)}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Panel */}
      {selectedDayDateStr && (
        <div className="bg-white rounded-2xl p-5 border border-indigo-200 shadow-md space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              <h4 className="text-base font-bold text-slate-900">
                {formatKoreanDate(selectedDayDateStr)} 내역
              </h4>
              <span className="text-xs text-slate-500 font-medium">({selectedDayItems.length}건)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAddModalWithDate(selectedDayDateStr)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>이 날짜에 등록</span>
              </button>
              <button
                onClick={() => setSelectedDayDateStr(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {selectedDayItems.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              이 날짜에 기록된 내역이 없습니다. 위 [이 날짜에 등록] 버튼을 눌러 추가해 보세요.
            </p>
          ) : (
            <div className="space-y-2">
              {selectedDayItems.map((tx) => {
                const cat = categoryMap.get(tx.categoryId);
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                          cat?.color || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <CategoryIcon name={cat?.iconName || 'HelpCircle'} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900">{tx.description}</div>
                        <div className="text-[11px] text-slate-500 font-medium flex items-center gap-2">
                          <span>{cat?.name}</span>
                          <span>•</span>
                          <span>{tx.paymentMethod}</span>
                          {tx.memo && <span>• {tx.memo}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className={`font-extrabold text-sm ${
                          tx.type === 'expense'
                            ? 'text-rose-600'
                            : tx.type === 'income'
                            ? 'text-emerald-600'
                            : 'text-indigo-600'
                        }`}
                      >
                        {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''}
                        {formatKRW(tx.amount)}
                      </div>
                      <button
                        onClick={() => onEditTransaction(tx)}
                        className="text-[10px] text-indigo-600 hover:underline font-semibold cursor-pointer"
                      >
                        수정하기
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
