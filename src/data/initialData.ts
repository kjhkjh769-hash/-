import { Category, FixedExpense, FinancialTip, SavingsGoal, Transaction, UserProfile } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  // Expense - Needs (고정/필수지출 - 50%)
  { id: 'cat_rent_util', name: '주거/월세/공과금', iconName: 'Home', color: 'bg-amber-100 text-amber-800 border-amber-200', type: 'expense', budgetRuleCategory: 'needs' },
  { id: 'cat_food', name: '식비/카페', iconName: 'Utensils', color: 'bg-orange-100 text-orange-800 border-orange-200', type: 'expense', budgetRuleCategory: 'needs' },
  { id: 'cat_transit', name: '교통/자전거/택시', iconName: 'Bus', color: 'bg-blue-100 text-blue-800 border-blue-200', type: 'expense', budgetRuleCategory: 'needs' },
  { id: 'cat_phone', name: '통신/인터넷', iconName: 'Smartphone', color: 'bg-indigo-100 text-indigo-800 border-indigo-200', type: 'expense', budgetRuleCategory: 'needs' },
  { id: 'cat_living', name: '생필품/마트', iconName: 'ShoppingBag', color: 'bg-teal-100 text-teal-800 border-teal-200', type: 'expense', budgetRuleCategory: 'needs' },
  
  // Expense - Wants (변동/위시지출 - 30%)
  { id: 'cat_shopping', name: '쇼핑/패션', iconName: 'Shirt', color: 'bg-pink-100 text-pink-800 border-pink-200', type: 'expense', budgetRuleCategory: 'wants' },
  { id: 'cat_hobby', name: '취미/운동/문화', iconName: 'Dumbbell', color: 'bg-purple-100 text-purple-800 border-purple-200', type: 'expense', budgetRuleCategory: 'wants' },
  { id: 'cat_event', name: '경조사/모임/선물', iconName: 'Gift', color: 'bg-rose-100 text-rose-800 border-rose-200', type: 'expense', budgetRuleCategory: 'wants' },
  { id: 'cat_sub', name: '구독/자기계발', iconName: 'BookOpen', color: 'bg-sky-100 text-sky-800 border-sky-200', type: 'expense', budgetRuleCategory: 'wants' },

  // Income
  { id: 'cat_salary', name: '월급/급여', iconName: 'Wallet', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', type: 'income' },
  { id: 'cat_bonus', name: '상여금/성과급', iconName: 'TrendingUp', color: 'bg-green-100 text-green-800 border-green-200', type: 'income' },
  { id: 'cat_side_income', name: '부수입/캐시백', iconName: 'Coins', color: 'bg-lime-100 text-lime-800 border-lime-200', type: 'income' },

  // Savings / Investments - (저축 - 20%)
  { id: 'cat_savings', name: '청년도약계좌/적금', iconName: 'PiggyBank', color: 'bg-cyan-100 text-cyan-800 border-cyan-200', type: 'saving', budgetRuleCategory: 'savings' },
  { id: 'cat_housing_sub', name: '주택청약통장', iconName: 'Landmark', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', type: 'saving', budgetRuleCategory: 'savings' },
  { id: 'cat_emergency', name: '비상금 파킹통장', iconName: 'ShieldCheck', color: 'bg-violet-100 text-violet-800 border-violet-200', type: 'saving', budgetRuleCategory: 'savings' },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: '김초보 님',
  jobTitle: '마케팅팀 신입사원 (1년차)',
  payDay: 25, // 25th of month
  netMonthlySalary: 2800000, // 280만원 실수령액
  targetSavingsRate: 30, // 30% 목표 저축
  ruleRatio: {
    needs: 50,  // 필수 50% (140만원)
    wants: 30,  // 선택 30% (84만원)
    savings: 20 // 저축 20% (56만원)
  }
};

export const INITIAL_FIXED_EXPENSES: FixedExpense[] = [
  {
    id: 'fixed_1',
    name: '청년 안심 주택 월세',
    amount: 450000,
    categoryId: 'cat_rent_util',
    payDay: 5,
    paymentMethod: '계좌이체',
    isActive: true,
    memo: '청년월세 지원금 20만원 차감 전 금액'
  },
  {
    id: 'fixed_2',
    name: '알뜰폰 요금제',
    amount: 19800,
    categoryId: 'cat_phone',
    payDay: 15,
    paymentMethod: '체크카드',
    isActive: true,
    memo: '무제한 15GB 7mbps'
  },
  {
    id: 'fixed_3',
    name: '청년도약계좌 자동이체',
    amount: 500000,
    categoryId: 'cat_savings',
    payDay: 26,
    paymentMethod: '계좌이체',
    isActive: true,
    memo: '정부기여금 최대 지급 조건'
  },
  {
    id: 'fixed_4',
    name: '주택청약 종합저축',
    amount: 100000,
    categoryId: 'cat_housing_sub',
    payDay: 26,
    paymentMethod: '계좌이체',
    isActive: true,
    memo: '연말정산 소득공제용'
  },
  {
    id: 'fixed_5',
    name: 'OTT 구독 (넷플릭스 파티)',
    amount: 4200,
    categoryId: 'cat_sub',
    payDay: 10,
    paymentMethod: '카카오페이/네이버페이',
    isActive: true
  }
];

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal_1',
    title: '첫 월급 비상금 파킹통장 300만원',
    targetAmount: 3000000,
    currentAmount: 1850000,
    targetDate: '2026-12-31',
    color: 'from-blue-500 to-indigo-600',
    iconName: 'Shield',
    memo: '갑작스러운 의료비나 퇴사 대비 최소 3개월 생활비'
  },
  {
    id: 'goal_2',
    title: '연말 해외여행 자금 모으기',
    targetAmount: 1500000,
    currentAmount: 900000,
    targetDate: '2026-11-30',
    color: 'from-amber-500 to-orange-600',
    iconName: 'Plane',
    memo: '도쿄/대만 연휴 3박 4일'
  },
  {
    id: 'goal_3',
    title: '맥북 프로 보상 기변 기금',
    targetAmount: 2200000,
    currentAmount: 650000,
    targetDate: '2027-03-31',
    color: 'from-emerald-500 to-teal-600',
    iconName: 'Laptop',
    memo: '업무 productivity 향상용'
  }
];

// Get relative date strings for sample transactions
const getTodayStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_1',
    type: 'income',
    amount: 2800000,
    categoryId: 'cat_salary',
    description: '(주)스타트업 8월 실수령 월급',
    date: getTodayStr(-10),
    paymentMethod: '계좌이체',
    memo: '기본급 + 식대 비과세 적용'
  },
  {
    id: 'tx_2',
    type: 'saving',
    amount: 500000,
    categoryId: 'cat_savings',
    description: '청년도약계좌 자동이체',
    date: getTodayStr(-9),
    paymentMethod: '계좌이체',
    isFixed: true,
    memo: '5년 만기 시 최대 5,000만원 형성'
  },
  {
    id: 'tx_3',
    type: 'expense',
    amount: 450000,
    categoryId: 'cat_rent_util',
    description: '8월 청년주택 월세 송금',
    date: getTodayStr(-8),
    paymentMethod: '계좌이체',
    isFixed: true
  },
  {
    id: 'tx_4',
    type: 'expense',
    amount: 11500,
    categoryId: 'cat_food',
    description: '구디역 제육볶음 팀 점심식사',
    date: getTodayStr(-3),
    paymentMethod: '체크카드'
  },
  {
    id: 'tx_5',
    type: 'expense',
    amount: 4500,
    categoryId: 'cat_food',
    description: '아메리카노 카페 출근길',
    date: getTodayStr(-3),
    paymentMethod: '체크카드'
  },
  {
    id: 'tx_6',
    type: 'expense',
    amount: 1550,
    categoryId: 'cat_transit',
    description: '지하철 출퇴근 환승',
    date: getTodayStr(-2),
    paymentMethod: '체크카드'
  },
  {
    id: 'tx_7',
    type: 'expense',
    amount: 32000,
    categoryId: 'cat_shopping',
    description: '무신사 여름 반팔 티셔츠 세일',
    date: getTodayStr(-2),
    paymentMethod: '카카오페이/네이버페이'
  },
  {
    id: 'tx_8',
    type: 'expense',
    amount: 18000,
    categoryId: 'cat_food',
    description: '퇴근 후 치맥 동기 모임',
    date: getTodayStr(-1),
    paymentMethod: '신용카드'
  },
  {
    id: 'tx_9',
    type: 'expense',
    amount: 8900,
    categoryId: 'cat_living',
    description: '다이소 자취 생필품 (청소용품)',
    date: getTodayStr(0),
    paymentMethod: '체크카드'
  },
  {
    id: 'tx_10',
    type: 'income',
    amount: 15000,
    categoryId: 'cat_side_income',
    description: '당근마켓 안 쓰는 서적 판매',
    date: getTodayStr(0),
    paymentMethod: '계좌이체'
  }
];

export const FINANCIAL_TIPS: FinancialTip[] = [
  {
    id: 'tip_1',
    title: '사회 초년생 통장 쪼개기 4단계',
    tag: '기초 재테크',
    summary: '월급통장, 소비통장, 비상금통장, 투자통장으로 나누면 자동 절약돼요.',
    details: '1. 월급통장: 급여 수령 후 고정비 및 적금 자동이체 출금용.\n2. 소비통장: 한 달 생활비(변동지출)만 넣어두고 체크카드 연결.\n3. 비상금통장: MMF나 파킹통장에 월급의 3~6개월치 보관.\n4. 투자통장: 적금 및 주식, 청약 전용 계좌.',
    badgeText: '추천 가이드',
    iconName: 'PieChart'
  },
  {
    id: 'tip_2',
    title: '신용카드 vs 체크카드 최적 황금 비율',
    tag: '신용점수 & 절세',
    summary: '연말정산 소득공제율은 체크카드(30%)가 신용카드(15%)의 2배입니다.',
    details: '총 급여액의 25%까지는 혜택 좋은 신용카드를 사용해 실적 및 할인 혜택을 챙기고, 25% 초과 금액부터는 소득공제율이 높은 체크카드나 현금영수증을 집중 사용하는 것이 유리합니다.',
    badgeText: '연말정산 꿀팁',
    iconName: 'CreditCard'
  },
  {
    id: 'tip_3',
    title: '청년도약계좌 & 청년우대형 청약통장',
    tag: '정부 지원 정책',
    summary: '정부 기여금 + 비과세 혜택으로 연 8~9%대 적금 효과를 누리세요.',
    details: '매월 최대 70만원 납입 시 정부 기여금(최대 6%)과 비과세 혜택이 적용됩니다. 또한 청년 주택드림 청약통장은 최고 4.5% 금리와 청약 당첨 시 저리 대출 연계 혜택을 지원합니다.',
    badgeText: '필수 신청',
    iconName: 'Sparkles'
  },
  {
    id: 'tip_4',
    title: '50 / 30 / 20 예산 관리 법칙',
    tag: '예산 관리',
    summary: '실수령액의 50%는 필수비, 30%는 생활/취미, 20%는 저축으로 배분하세요.',
    details: '월급 280만원 기준:\n• 필수 지출 (Needs): 140만원 (월세, 공과금, 교통비, 식비)\n• 선택 지출 (Wants): 84만원 (쇼핑, 외식, 문화, 취미)\n• 저축 및 투자 (Savings): 56만원 (적금, 청약, 비상금)',
    badgeText: '글로벌 표준',
    iconName: 'Target'
  }
];
