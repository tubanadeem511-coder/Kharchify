import { format } from 'date-fns'
import type { Category, Expense } from '../types/database'

export interface ExpenseExportRow {
  date: string
  title: string
  category: string
  amount: number
  notes: string
}

export function getExpenseExportRows(
  expenses: Expense[],
  categories: Category[],
): ExpenseExportRow[] {
  const categoriesById = new Map(
    categories.map((category) => [category.id, category.name]),
  )

  return expenses.map((expense) => ({
    date: expense.expense_date,
    title: expense.title,
    category: categoriesById.get(expense.category_id) ?? 'Unknown category',
    amount: Math.round(expense.amount * 100) / 100,
    notes: expense.description ?? '',
  }))
}

function escapeCsvCell(value: string): string {
  const normalizedValue = value.normalize('NFKC')
  let firstMeaningfulCharacter = 0
  while (
    firstMeaningfulCharacter < normalizedValue.length &&
    normalizedValue.charCodeAt(firstMeaningfulCharacter) <= 0x20
  ) {
    firstMeaningfulCharacter += 1
  }
  const formulaLike = '=+-@'.includes(
    normalizedValue[firstMeaningfulCharacter] ?? '',
  )
  const safeValue = formulaLike ? `'${value}` : value
  return `"${safeValue.replaceAll('"', '""')}"`
}

export function buildExpensesCsv(rows: ExpenseExportRow[]): string {
  const header = ['Date', 'Title', 'Category', 'Amount (PKR)', 'Notes']
  const records = rows.map((row) => [
    row.date,
    row.title,
    row.category,
    row.amount.toFixed(2),
    row.notes,
  ])
  return `\uFEFF${[header, ...records]
    .map((record) => record.map(escapeCsvCell).join(','))
    .join('\r\n')}`
}

export function buildExpensesJson(rows: ExpenseExportRow[]): string {
  return JSON.stringify(rows, null, 2)
}

export function downloadReport(
  contents: string,
  extension: 'csv' | 'json',
  mimeType: string,
  exportDate = new Date(),
): void {
  const file = new Blob([contents], { type: `${mimeType};charset=utf-8` })
  const objectUrl = URL.createObjectURL(file)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = `kharchify-expenses-${format(exportDate, 'yyyy-MM-dd')}.${extension}`
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
}
