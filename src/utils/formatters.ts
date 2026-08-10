/**
 * Format Korean Won currency
 */
export function formatKRW(amount: number, short = false): string {
  if (isNaN(amount)) return '0원';
  
  if (short && Math.abs(amount) >= 10000) {
    const man = Math.floor(amount / 10000);
    const remainder = Math.round((amount % 10000) / 1000);
    if (remainder > 0) {
      return `${man.toLocaleString()}만 ${remainder * 1000}원`;
    }
    return `${man.toLocaleString()}만원`;
  }
  
  return `${amount.toLocaleString('ko-KR')}원`;
}

/**
 * Calculate D-Day to next salary day
 */
export function getPayDayDDay(payDay: number): { daysLeft: number; nextDateStr: string } {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed
  const currentDate = today.getDate();

  let targetDate = new Date(currentYear, currentMonth, payDay);

  if (currentDate > payDay) {
    // Next month's payday
    targetDate = new Date(currentYear, currentMonth + 1, payDay);
  }

  const diffTime = targetDate.getTime() - new Date(currentYear, currentMonth, currentDate).getTime();
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');

  return {
    daysLeft,
    nextDateStr: `${year}-${month}-${day}`
  };
}

/**
 * Format YYYY-MM-DD to Korean date string
 */
export function formatKoreanDate(dateStr: string, includeDayOfWeek = true): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  if (!includeDayOfWeek) {
    return `${month}월 ${day}일`;
  }

  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const dayOfWeek = days[date.getDay()];

  return `${month}월 ${day}일 (${dayOfWeek})`;
}

/**
 * Get current year and month YYYY-MM
 */
export function getCurrentYearMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Get days in month YYYY-MM
 */
export function getDaysInMonth(yearMonthStr: string): number {
  const [year, month] = yearMonthStr.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}
