import React, { useState } from 'react';
import { Search, Filter, Trash2, Edit2, Plus, Calendar, Tag, CreditCard, ArrowDownRight, ArrowUpRight, PiggyBank } from 'lucide-react';
import { Category, Transaction, TransactionType } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { formatKRW, formatKoreanDate } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  currentYearMonth: string;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenAddModal: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  currentYearMonth,
  onEditTransaction,
  onDeleteTransaction,
  onOpenAddModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<TransactionType | 'all'>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Filter transactions
  const filtered = transactions.filter((tx) => {
    // Month filter
    if (!tx.date.startsWith(currentYearMonth)) return false;

    // Type filter
    if (selectedType !== 'all' && tx.type !== selectedType) return false;

    // Category filter
    if (selectedCategoryId !== 'all' && tx.categoryId !== selectedCategoryId) return false;

    // Search query filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const cat = categoryMap.get(tx.categoryId);
      const matchesDesc = tx.description.toLowerCase().includes(q);
      const matchesMemo = tx.memo?.toLowerCase().includes(q) || false;
      const matchesCat = cat?.name.toLowerCase().includes(q) || false;
      const matchesPay = tx.paymentMethod.toLowerCase().includes(q);
      return matchesDesc || matchesMemo || matchesCat || matchesPay;
    }

    return true;
  });

  // Group by date YYYY-MM-DD
  const groupedByDate: { [dateStr: string]: Transaction[] } = {};
  filtered.forEach((tx) => {
    if (!groupedByDate[tx.date]) {
      groupedByDate[tx.date] = [];
    }
    groupedByDate[tx.date].push(tx);
  });

  // Sort dates descending
  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  // Quick summary of filtered items
  const totalFilteredExpense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalFilteredIncome = filtered
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalFilteredSaving = filtered
    .filter((t) => t.type === 'saving')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="내역, 카테고리, 메모 또는 결제 수단 검색..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>

          <button
            onClick={onOpenAddModal}
            className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow transition-all cursor-pointer whitespace-nowrap active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>새 내역 등록</span>
          </button>
        </div>

        {/* Filter Chips & Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Type Filter Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedType === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              전체 ({filtered.length})
            </button>
            <button
              onClick={() => setSelectedType('expense')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedType === 'expense'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              지출
            </button>
            <button
              onClick={() => setSelectedType('income')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedType === 'income'
                  ? 'bg-emerald-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              수입
            </button>
            <button
              onClick={() => setSelectedType('saving')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedType === 'saving'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              저축
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold hidden sm:inline">카테고리:</span>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">모든 카테고리</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type === 'expense' ? '지출' : c.type === 'income' ? '수입' : '저축'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtered Sum Ribbon */}
        <div className="bg-slate-50/80 rounded-xl p-3 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-600 gap-2 border border-slate-100">
          <div className="flex items-center gap-3">
            <span>
              선택 기간 총 지출: <strong className="text-rose-600">{formatKRW(totalFilteredExpense)}</strong>
            </span>
            <span>
              총 수입: <strong className="text-emerald-600">{formatKRW(totalFilteredIncome)}</strong>
            </span>
            <span>
              총 저축: <strong className="text-indigo-600">{formatKRW(totalFilteredSaving)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Transactions List Grouped By Date */}
      {sortedDates.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-2xs space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-800">해당 조건에 맞는 가계부 내역이 없습니다.</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            새로운 지출이나 수입 내역을 등록하거나 검색/필터 조건을 변경해 보세요!
          </p>
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>내역 등록하기</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((dateStr) => {
            const dayItems = groupedByDate[dateStr];
            const dayIncome = dayItems.filter((i) => i.type === 'income').reduce((s, i) => s + i.amount, 0);
            const dayExpense = dayItems.filter((i) => i.type === 'expense').reduce((s, i) => s + i.amount, 0);

            return (
              <div key={dateStr} className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                {/* Date Group Header */}
                <div className="bg-slate-50/80 px-4 sm:px-5 py-2.5 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{formatKoreanDate(dateStr)}</span>
                  </div>
                  <div className="flex items-center gap-3 font-semibold text-[11px]">
                    {dayIncome > 0 && <span className="text-emerald-600">+수입 {formatKRW(dayIncome, true)}</span>}
                    {dayExpense > 0 && <span className="text-rose-600">-지출 {formatKRW(dayExpense, true)}</span>}
                  </div>
                </div>

                {/* Date Items List */}
                <div className="divide-y divide-slate-100">
                  {dayItems.map((tx) => {
                    const cat = categoryMap.get(tx.categoryId);
                    const isExpense = tx.type === 'expense';
                    const isIncome = tx.type === 'income';

                    return (
                      <div
                        key={tx.id}
                        className="p-3.5 sm:p-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3 group"
                      >
                        {/* Left Info */}
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Category Badge Icon */}
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                              cat?.color || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <CategoryIcon name={cat?.iconName || 'HelpCircle'} className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                                {tx.description}
                              </span>
                              {tx.isFixed && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                                  고정비
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-medium">
                              <span className="text-slate-700 font-semibold">{cat?.name || '기타'}</span>
                              <span>•</span>
                              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                {tx.paymentMethod}
                              </span>
                              {tx.memo && (
                                <>
                                  <span>•</span>
                                  <span className="text-slate-400 italic truncate max-w-[150px] sm:max-w-[250px]">
                                    "{tx.memo}"
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right Amount & Actions */}
                        <div className="flex items-center gap-3 shrink-0 text-right">
                          <div className="space-y-0.5">
                            <div
                              className={`text-sm sm:text-base font-extrabold ${
                                isExpense
                                  ? 'text-rose-600'
                                  : isIncome
                                  ? 'text-emerald-600'
                                  : 'text-indigo-600'
                              }`}
                            >
                              {isExpense ? '-' : isIncome ? '+' : ''}
                              {formatKRW(tx.amount)}
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium block">
                              {isExpense ? '지출' : isIncome ? '수입' : '저축적립'}
                            </span>
                          </div>

                          {/* Quick action buttons */}
                          <div className="opacity-100 sm:opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                            <button
                              onClick={() => onEditTransaction(tx)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                              title="수정"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('이 내역을 삭제하시겠습니까?')) {
                                  onDeleteTransaction(tx.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
