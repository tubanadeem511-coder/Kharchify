import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isValid,
  parseISO,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns'
import type { Category, Expense } from '../types/database'

export type ReportPeriod =
  | 'last7Days'
  | 'last30Days'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisYear'
  | 'allTime'
  | 'custom'

export interface DateRange {
  startDate: string
  endDate: string
}

export interface SpendingPoint {
  key: string
  label: string
  amount: number
}

export interface CategorySpending {
  id: string
  name: string
  color: string
  amount: number
  transactions: number
  percentage: number
}

export interface AnalyticsSummary {
  totalAmount: number
  averageDailyAmount: number
  averageTransactionAmount: number
  transactionCount: number
  highestSpendingDay: SpendingPoint | null
  mostUsedCategory: CategorySpending | null
  highestSpendingCategory: CategorySpending | null
  lowestSpendingCategory: CategorySpending | null
  categorySpending: CategorySpending[]
}

export interface MonthComparison {
  currentAmount: number
  previousAmount: number
  difference: number
  percentageChange: number | null
}

function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

function cents(amount: number): number {
  return Math.round(amount * 100)
}

function sumCents(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + cents(expense.amount), 0)
}

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const parsed = parseISO(value)
  return isValid(parsed) && toDateKey(parsed) === value
}

export function getDateRange(
  period: ReportPeriod,
  expenses: Expense[],
  today: Date,
  customStart = '',
  customEnd = '',
): DateRange | null {
  const todayKey = toDateKey(today)
  switch (period) {
    case 'last7Days':
      return { startDate: toDateKey(subDays(today, 6)), endDate: todayKey }
    case 'last30Days':
      return { startDate: toDateKey(subDays(today, 29)), endDate: todayKey }
    case 'thisMonth':
      return {
        startDate: toDateKey(startOfMonth(today)),
        endDate: todayKey,
      }
    case 'lastMonth': {
      const previousMonth = subMonths(today, 1)
      return {
        startDate: toDateKey(startOfMonth(previousMonth)),
        endDate: toDateKey(endOfMonth(previousMonth)),
      }
    }
    case 'thisYear':
      return {
        startDate: toDateKey(startOfYear(today)),
        endDate: todayKey,
      }
    case 'allTime': {
      const dates = expenses.map((expense) => expense.expense_date).sort()
      const latestDate = dates.at(-1) ?? todayKey
      return {
        startDate: dates[0] ?? todayKey,
        endDate: latestDate > todayKey ? latestDate : todayKey,
      }
    }
    case 'custom':
      if (
        !isDateKey(customStart) ||
        !isDateKey(customEnd) ||
        customStart > customEnd
      ) {
        return null
      }
      return { startDate: customStart, endDate: customEnd }
  }
}

export function filterExpensesByRange(
  expenses: Expense[],
  range: DateRange | null,
): Expense[] {
  if (!range) {
    return []
  }
  return expenses.filter(
    (expense) =>
      expense.expense_date >= range.startDate &&
      expense.expense_date <= range.endDate,
  )
}

export function getAnalyticsSummary(
  expenses: Expense[],
  categories: Category[],
  range: DateRange,
): AnalyticsSummary {
  const totalCents = sumCents(expenses)
  const dayCount =
    differenceInCalendarDays(
      parseISO(range.endDate),
      parseISO(range.startDate),
    ) + 1
  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  )
  const categoryTotals = new Map<
    string,
    { name: string; color: string; amountCents: number; transactions: number }
  >()
  const dailyTotals = new Map<string, number>()

  for (const expense of expenses) {
    const category = categoryMap.get(expense.category_id)
    const currentCategory = categoryTotals.get(expense.category_id) ?? {
      name: category?.name ?? 'Unknown category',
      color: category?.color ?? '#10B981',
      amountCents: 0,
      transactions: 0,
    }
    currentCategory.amountCents += cents(expense.amount)
    currentCategory.transactions += 1
    categoryTotals.set(expense.category_id, currentCategory)

    dailyTotals.set(
      expense.expense_date,
      (dailyTotals.get(expense.expense_date) ?? 0) + cents(expense.amount),
    )
  }

  const categorySpending = [...categoryTotals.entries()]
    .map(([id, category]) => ({
      id,
      name: category.name,
      color: category.color,
      amount: category.amountCents / 100,
      transactions: category.transactions,
      percentage:
        totalCents === 0 ? 0 : (category.amountCents / totalCents) * 100,
    }))
    .sort((left, right) => right.amount - left.amount || left.name.localeCompare(right.name))

  const activeCategories = categorySpending.filter(
    (category) => category.amount > 0,
  )
  const highestDay = [...dailyTotals.entries()].sort(
    ([leftDate, leftAmount], [rightDate, rightAmount]) =>
      rightAmount - leftAmount || leftDate.localeCompare(rightDate),
  )[0]
  const mostUsedCategory = [...categorySpending].sort(
    (left, right) =>
      right.transactions - left.transactions ||
      right.amount - left.amount ||
      left.name.localeCompare(right.name),
  )[0]

  return {
    totalAmount: totalCents / 100,
    averageDailyAmount:
      dayCount > 0 ? totalCents / Math.max(dayCount, 1) / 100 : 0,
    averageTransactionAmount:
      expenses.length > 0 ? totalCents / expenses.length / 100 : 0,
    transactionCount: expenses.length,
    highestSpendingDay: highestDay
      ? {
          key: highestDay[0],
          label: format(parseISO(highestDay[0]), 'MMM d, yyyy'),
          amount: highestDay[1] / 100,
        }
      : null,
    mostUsedCategory: mostUsedCategory ?? null,
    highestSpendingCategory: activeCategories[0] ?? null,
    lowestSpendingCategory:
      activeCategories.length > 0
        ? activeCategories[activeCategories.length - 1]
        : null,
    categorySpending,
  }
}

export function groupExpensesByDay(
  expenses: Expense[],
  range: DateRange,
  windowDays = 30,
): SpendingPoint[] {
  const rangeStart = parseISO(range.startDate)
  const rangeEnd = parseISO(range.endDate)
  const windowStart = subDays(rangeEnd, Math.max(windowDays, 1) - 1)
  const startDate =
    rangeStart > windowStart ? rangeStart : windowStart
  const days = differenceInCalendarDays(rangeEnd, startDate) + 1
  const totals = new Map<string, number>()

  for (const expense of expenses) {
    totals.set(
      expense.expense_date,
      (totals.get(expense.expense_date) ?? 0) + cents(expense.amount),
    )
  }

  return Array.from({ length: Math.max(days, 0) }, (_, index) => {
    const date = addDays(startDate, index)
    const key = toDateKey(date)
    return {
      key,
      label: format(date, 'MMM d'),
      amount: (totals.get(key) ?? 0) / 100,
    }
  })
}

export function groupExpensesByMonth(expenses: Expense[]): SpendingPoint[] {
  const totals = new Map<string, number>()
  for (const expense of expenses) {
    const key = expense.expense_date.slice(0, 7)
    totals.set(key, (totals.get(key) ?? 0) + cents(expense.amount))
  }

  return [...totals.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, amount]) => ({
      key,
      label: format(parseISO(`${key}-01`), 'MMM yyyy'),
      amount: amount / 100,
    }))
}

export function groupExpensesByYear(expenses: Expense[]): SpendingPoint[] {
  const totals = new Map<string, number>()
  for (const expense of expenses) {
    const key = expense.expense_date.slice(0, 4)
    totals.set(key, (totals.get(key) ?? 0) + cents(expense.amount))
  }

  return [...totals.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, amount]) => ({
      key,
      label: key,
      amount: amount / 100,
    }))
}

export function groupExpensesForTrend(
  expenses: Expense[],
  range: DateRange,
): { points: SpendingPoint[]; unit: 'day' | 'month' } {
  const days =
    differenceInCalendarDays(
      parseISO(range.endDate),
      parseISO(range.startDate),
    ) + 1
  if (days <= 90) {
    return { points: groupExpensesByDay(expenses, range, days), unit: 'day' }
  }
  return { points: groupExpensesByMonth(expenses), unit: 'month' }
}

export function getMonthComparison(
  expenses: Expense[],
  today: Date,
): MonthComparison {
  const currentMonth = format(today, 'yyyy-MM')
  const previousMonth = format(subMonths(today, 1), 'yyyy-MM')
  const currentCents = sumCents(
    expenses.filter((expense) => expense.expense_date.startsWith(currentMonth)),
  )
  const previousCents = sumCents(
    expenses.filter((expense) => expense.expense_date.startsWith(previousMonth)),
  )

  return {
    currentAmount: currentCents / 100,
    previousAmount: previousCents / 100,
    difference: (currentCents - previousCents) / 100,
    percentageChange:
      previousCents === 0
        ? null
        : ((currentCents - previousCents) / previousCents) * 100,
  }
}
