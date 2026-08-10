import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardSummary } from './components/DashboardSummary';
import { TransactionList } from './components/TransactionList';
import { CalendarView } from './components/CalendarView';
import { BudgetAndFixedExpense } from './components/BudgetAndFixedExpense';
import { SavingsGoals } from './components/SavingsGoals';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { YoungStarterTips } from './components/YoungStarterTips';
import { TransactionFormModal } from './components/TransactionFormModal';
import { UserProfileModal } from './components/UserProfileModal';
import {
  DEFAULT_CATEGORIES,
  INITIAL_FIXED_EXPENSES,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from './data/initialData';
import { FixedExpense, SavingsGoal, Transaction, UserProfile } from './types';
import { getCurrentYearMonth } from './utils/formatters';

export default function App() {
  // Current Year-Month State (YYYY-MM)
  const [currentYearMonth, setCurrentYearMonth] = useState<string>(() => {
    return getCurrentYearMonth();
  });

  // Active Tab State
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Core Data Persistent States
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('young_starter_user_profile');
    return saved ? JSON.parse(saved) : INITIAL_USER_PROFILE;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('young_starter_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(() => {
    const saved = localStorage.getItem('young_starter_fixed_expenses');
    return saved ? JSON.parse(saved) : INITIAL_FIXED_EXPENSES;
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('young_starter_savings_goals');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_GOALS;
  });

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('young_starter_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('young_starter_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('young_starter_fixed_expenses', JSON.stringify(fixedExpenses));
  }, [fixedExpenses]);

  useEffect(() => {
    localStorage.setItem('young_starter_savings_goals', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  // Transaction Handlers
  const handleSaveTransaction = (txData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      // Edit existing
      setTransactions((prev) =>
        prev.map((t) => (t.id === editingTransaction.id ? { ...txData, id: t.id } : t))
      );
      setEditingTransaction(null);
    } else {
      // Add new
      const newTx: Transaction = {
        ...txData,
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsAddModalOpen(true);
  };

  const handleOpenAddModalWithDate = (dateStr: string) => {
    setEditingTransaction({
      id: '',
      type: 'expense',
      amount: 0,
      categoryId: DEFAULT_CATEGORIES[0].id,
      description: '',
      date: dateStr,
      paymentMethod: '체크카드',
    });
    setIsAddModalOpen(true);
  };

  // Fixed Expense Handlers
  const handleAddFixedExpense = (newFixed: Omit<FixedExpense, 'id'>) => {
    const fixedObj: FixedExpense = {
      ...newFixed,
      id: `fixed_${Date.now()}`,
    };
    setFixedExpenses((prev) => [...prev, fixedObj]);
  };

  const handleToggleFixedExpense = (id: string) => {
    setFixedExpenses((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isActive: !f.isActive } : f))
    );
  };

  const handleDeleteFixedExpense = (id: string) => {
    setFixedExpenses((prev) => prev.filter((f) => f.id !== id));
  };

  // Savings Goals Handlers
  const handleAddSavingsGoal = (newGoal: Omit<SavingsGoal, 'id'>) => {
    const goalObj: SavingsGoal = {
      ...newGoal,
      id: `goal_${Date.now()}`,
    };
    setSavingsGoals((prev) => [...prev, goalObj]);
  };

  const handleDepositGoal = (goalId: string, amount: number) => {
    setSavingsGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g))
    );

    // Optional: Log a saving transaction
    const targetGoal = savingsGoals.find((g) => g.id === goalId);
    if (targetGoal) {
      const todayStr = new Date().toISOString().split('T')[0];
      const savingTx: Transaction = {
        id: `tx_saving_${Date.now()}`,
        type: 'saving',
        amount,
        categoryId: 'cat_savings',
        description: `[목돈 모으기] ${targetGoal.title} 입금`,
        date: todayStr,
        paymentMethod: '계좌이체',
      };
      setTransactions((prev) => [savingTx, ...prev]);
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Header Bar */}
      <Header
        currentYearMonth={currentYearMonth}
        onYearMonthChange={setCurrentYearMonth}
        userProfile={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={() => {
          setEditingTransaction(null);
          setIsAddModalOpen(true);
        }}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'dashboard' && (
          <DashboardSummary
            transactions={transactions}
            categories={DEFAULT_CATEGORIES}
            fixedExpenses={fixedExpenses}
            userProfile={userProfile}
            currentYearMonth={currentYearMonth}
            onNavigateTab={setActiveTab}
            onOpenAddModal={() => {
              setEditingTransaction(null);
              setIsAddModalOpen(true);
            }}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            categories={DEFAULT_CATEGORIES}
            currentYearMonth={currentYearMonth}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onOpenAddModal={() => {
              setEditingTransaction(null);
              setIsAddModalOpen(true);
            }}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            transactions={transactions}
            categories={DEFAULT_CATEGORIES}
            currentYearMonth={currentYearMonth}
            onOpenAddModalWithDate={handleOpenAddModalWithDate}
            onEditTransaction={handleEditTransaction}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetAndFixedExpense
            userProfile={userProfile}
            onUpdateUserProfile={setUserProfile}
            fixedExpenses={fixedExpenses}
            categories={DEFAULT_CATEGORIES}
            onAddFixedExpense={handleAddFixedExpense}
            onToggleFixedExpense={handleToggleFixedExpense}
            onDeleteFixedExpense={handleDeleteFixedExpense}
          />
        )}

        {activeTab === 'goals' && (
          <SavingsGoals
            goals={savingsGoals}
            onAddGoal={handleAddSavingsGoal}
            onDepositGoal={handleDepositGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsCharts
            transactions={transactions}
            categories={DEFAULT_CATEGORIES}
            currentYearMonth={currentYearMonth}
          />
        )}

        {activeTab === 'ai-coach' && <YoungStarterTips userProfile={userProfile} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>🌱 사회초년생 맞춤 자산 관리 가계부 • 50/30/20 법칙 기반</span>
          <span>© 2026 첫월급 가계부. 모든 데이터는 브라우저에 안전하게 보관됩니다.</span>
        </div>
      </footer>

      {/* Transaction Add/Edit Modal */}
      <TransactionFormModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        categories={DEFAULT_CATEGORIES}
        initialData={editingTransaction}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onSaveProfile={setUserProfile}
      />
    </div>
  );
}
