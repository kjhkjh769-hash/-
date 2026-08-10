export type TransactionType = 'income' | 'expense' | 'saving';

export type BudgetRuleCategory = 'needs' | 'wants' | 'savings'; // 50(필수) / 30(선택) / 20(저축)

export type PaymentMethod = '체크카드' | '신용카드' | '계좌이체' | '현금' | '청년동행카드/복지포인트' | '카카오페이/네이버페이';

export interface Category {
  id: string;
  name: string;
  iconName: string; // Lucide icon name
  color: string; // Tailwind background/text color class
  type: TransactionType;
  budgetRuleCategory?: BudgetRuleCategory;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  description: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  isFixed?: boolean;
  memo?: string;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  payDay: number; // Day of month (1-31)
  paymentMethod: PaymentMethod;
  isActive: boolean;
  memo?: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  color: string;
  iconName: string;
  memo?: string;
}

export interface UserProfile {
  name: string;
  jobTitle: string;
  payDay: number; // e.g. 25th of month
  netMonthlySalary: number; // Monthly net salary in KRW
  targetSavingsRate: number; // Percentage, default 20%
  ruleRatio: {
    needs: number; // e.g. 50%
    wants: number; // e.g. 30%
    savings: number; // e.g. 20%
  };
}

export interface FinancialTip {
  id: string;
  title: string;
  tag: string;
  summary: string;
  details: string;
  badgeText?: string;
  iconName: string;
}
