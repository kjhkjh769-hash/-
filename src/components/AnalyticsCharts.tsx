import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { PieChart as PieIcon, BarChart3, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { Category, Transaction } from '../types';
import { formatKRW } from '../utils/formatters';

interface AnalyticsChartsProps {
  transactions: Transaction[];
  categories: Category[];
  currentYearMonth: string;
}

const COLORS = [
  '#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#ec4899',
  '#06b6d4', '#8b5cf6', '#14b8a6', '#f97316', '#64748b'
];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  transactions,
  categories,
  currentYearMonth,
}) => {
  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Monthly transactions
  const monthlyTransactions = transactions.filter((tx) => tx.date.startsWith(currentYearMonth));

  // Category expense sum
  const expenseByCategory: { [catId: string]: number } = {};
  let totalExpense = 0;

  monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      expenseByCategory[tx.categoryId] = (expenseByCategory[tx.categoryId] || 0) + tx.amount;
      totalExpense += tx.amount;
    });

  // Pie chart dataset
  const pieData = Object.keys(expenseByCategory)
    .map((catId) => {
      const cat = categoryMap.get(catId);
      return {
        name: cat?.name || '기타',
        value: expenseByCategory[catId],
        color: cat?.color,
      };
    })
    .sort((a, b) => b.value - a.value);

  // Bar chart dataset: Income vs Expense vs Saving
  const totalIncome = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSaving = monthlyTransactions
    .filter((tx) => tx.type === 'saving')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const barData = [
    { name: '수입 (+)', amount: totalIncome, fill: '#10b981' },
    { name: '지출 (-)', amount: totalExpense, fill: '#f43f5e' },
    { name: '저축 (💰)', amount: totalSaving, fill: '#6366f1' },
  ];

  // Identify top category
  const topCategory = pieData[0];

  return (
    <div className="space-y-6">
      {/* Top Diagnosis Card */}
      {topCategory && totalExpense > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-2xl p-5 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  소비 패턴 진단
                </span>
                <span className="text-xs font-bold text-amber-900">
                  이번 달 최고 지출 항목: {topCategory.name}
                </span>
              </div>
              <p className="text-xs text-amber-950 mt-1 leading-relaxed font-medium">
                총 지출의 <strong className="text-amber-800">{Math.round((topCategory.value / totalExpense) * 100)}%</strong>인{' '}
                <strong>{formatKRW(topCategory.value)}</strong>을 [ {topCategory.name} ]에 지출하셨습니다.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart: Expense Breakdown */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">카테고리별 지출 비중</h3>
            </div>
            <span className="text-xs text-slate-500 font-bold">총 {formatKRW(totalExpense)}</span>
          </div>

          {pieData.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400">
              이번 달 등록된 지출 내역이 없습니다.
            </div>
          ) : (
            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatKRW(value), '금액']}
                    contentStyle={{ borderRadius: '12px', fontSize: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend
                    formatter={(value) => <span className="text-xs text-slate-700 font-semibold">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Cash Flow Breakdown */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">이번 달 현금 흐름 (수입 vs 지출 vs 저축)</h3>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 600, fill: '#475569' }} />
                <YAxis tickFormatter={(val) => `${Math.round(val / 10000)}만`} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: number) => [formatKRW(value), '금액']}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={45}>
                  {barData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
