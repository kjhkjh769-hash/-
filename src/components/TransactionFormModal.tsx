import React, { useState, useEffect } from 'react';
import { X, Check, Calendar, CreditCard, Tag, Plus, Calculator } from 'lucide-react';
import { Category, PaymentMethod, Transaction, TransactionType } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  categories: Category[];
  initialData?: Transaction | null;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  initialData,
}) => {
  if (!isOpen) return null;

  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<number>(0);
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayStr());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('체크카드');
  const [isFixed, setIsFixed] = useState<boolean>(false);
  const [memo, setMemo] = useState<string>('');

  // Load initial data for editing if provided
  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount);
      setCategoryId(initialData.categoryId);
      setDescription(initialData.description);
      setDate(initialData.date);
      setPaymentMethod(initialData.paymentMethod);
      setIsFixed(initialData.isFixed || false);
      setMemo(initialData.memo || '');
    } else {
      // Default reset
      setType('expense');
      setAmount(0);
      setDescription('');
      setDate(getTodayStr());
      setPaymentMethod('체크카드');
      setIsFixed(false);
      setMemo('');

      // Auto pick first category matching expense
      const firstMatchingCat = categories.find((c) => c.type === 'expense');
      if (firstMatchingCat) {
        setCategoryId(firstMatchingCat.id);
      }
    }
  }, [initialData, isOpen, categories]);

  // Filter categories matching current transaction type
  const availableCategories = categories.filter((c) => c.type === type);

  // Switch category if type changes and current category doesn't match
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const firstCat = categories.find((c) => c.type === newType);
    if (firstCat) {
      setCategoryId(firstCat.id);
    }
  };

  const handleAddAmount = (addVal: number) => {
    setAmount((prev) => Math.max(0, prev + addVal));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('금액을 1원 이상 입력해 주세요.');
      return;
    }
    if (!description.trim()) {
      alert('사용 내역 또는 내용을 입력해 주세요.');
      return;
    }
    if (!categoryId) {
      alert('카테고리를 선택해 주세요.');
      return;
    }

    onSave({
      type,
      amount,
      categoryId,
      description: description.trim(),
      date,
      paymentMethod,
      isFixed,
      memo: memo.trim() || undefined,
    });

    onClose();
  };

  const paymentMethods: PaymentMethod[] = [
    '체크카드',
    '신용카드',
    '계좌이체',
    '카카오페이/네이버페이',
    '청년동행카드/복지포인트',
    '현금',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? '내역 수정' : '새 가계부 내역 작성'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5">
          {/* Transaction Type Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              지출 (-)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              수입 (+)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('saving')}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                type === 'saving'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              저축/적금 (💰)
            </button>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">금액 (원)</label>
            <div className="relative">
              <input
                type="number"
                value={amount === 0 ? '' : amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="0"
                className="w-full text-right text-2xl font-extrabold px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-900"
                required
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">
                ₩
              </span>
            </div>

            {/* Quick add chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[1000, 10000, 50000, 100000, 500000].map((addVal) => (
                <button
                  key={addVal}
                  type="button"
                  onClick={() => handleAddAmount(addVal)}
                  className="px-2.5 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  +{addVal >= 10000 ? `${addVal / 10000}만` : `${addVal / 1000}천`}원
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount(0)}
                className="px-2.5 py-1 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
              >
                초기화
              </button>
            </div>
          </div>

          {/* Description Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">사용 내역 / 내용</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="예: 팀 점심 식대, 지하철 정기권, 무신사 티셔츠"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-900"
              required
            />
          </div>

          {/* Category Picker Grid */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">카테고리</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50/50">
              {availableCategories.map((cat) => {
                const isSelected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-all text-left cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <CategoryIcon name={cat.iconName} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">날짜</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">결제 수단</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Additional Memo & Options */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">메모 (선택사항)</label>
            <input
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="특이사항이나 연말정산 공제 여부 등 메모"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Submit Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{initialData ? '수정 완료' : '내역 저장'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
