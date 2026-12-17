import { format } from 'date-fns'
import type { Expense } from '../types/database'

export interface ExpenseStats {
  todayAmount: number
  monthAmount: number
  totalAmount: number
  transactionCount: number
}

function sumInCents(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => {
    return total + Math.round(expense.amount * 100)
  }, 0)
}

export function calculateExpenseStats(
  expenses: Expense[],
  today = new Date(),
): ExpenseStats {
  const todayKey = format(today, 'yyyy-MM-dd')
  const monthKey = todayKey.slice(0, 7)
  const todayExpenses = expenses.filter(
    (expense) => expense.expense_date === todayKey,
  )
  const monthExpenses = expenses.filter((expense) =>
    expense.expense_date.startsWith(monthKey),
  )

  return {
    todayAmount: sumInCents(todayExpenses) / 100,
    monthAmount: sumInCents(monthExpenses) / 100,
    totalAmount: sumInCents(expenses) / 100,
    transactionCount: expenses.length,
  }
}
