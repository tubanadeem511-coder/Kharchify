import type { Category, Expense } from '../types/database'

export function filterExpenses(
  expenses: Expense[],
  categories: Category[],
  search: string,
  categoryFilter: string,
): Expense[] {
  const query = search.trim().toLocaleLowerCase()
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  )

  return expenses.filter((expense) => {
    const matchesCategory =
      categoryFilter === 'all' || expense.category_id === categoryFilter
    const matchesSearch =
      !query ||
      [expense.title, expense.description ?? '', categoryNames.get(expense.category_id) ?? '']
        .join(' ')
        .toLocaleLowerCase()
        .includes(query)
    return matchesCategory && matchesSearch
  })
}
