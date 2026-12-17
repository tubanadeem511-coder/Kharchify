import { format, parseISO } from 'date-fns'
import {
  ArrowUpRight,
  Pencil,
  Plus,
  ReceiptText,
  Search,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Category, Expense } from '../../types/database'
import { formatCurrency } from '../../utils/currency'
import { filterExpenses as filterExpenseRecords } from '../../utils/expenseFilters'
import { CategoryBadge } from './CategoryBadge'

interface ExpenseHistoryProps {
  expenses: Expense[]
  categories: Category[]
  onAddExpense: () => void
  onEditExpense: (expense: Expense) => void
  onDeleteExpense: (expense: Expense) => void
  deletingExpenseId: string | null
  dataUnavailable?: boolean
}

export function ExpenseHistory({
  expenses,
  categories,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  deletingExpenseId,
  dataUnavailable = false,
}: ExpenseHistoryProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )
  const filteredExpenses = useMemo(
    () => filterExpenseRecords(expenses, categories, search, categoryFilter),
    [expenses, categories, search, categoryFilter],
  )
  const isFiltering = Boolean(search.trim()) || categoryFilter !== 'all'

  return (
    <section
      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-surface"
      id="expenses"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-lg font-medium tracking-[-0.025em] text-foreground">
            Expense history
          </h2>
          <p className="mt-1 text-xs text-muted">
            {isFiltering
              ? `${filteredExpenses.length.toLocaleString()} of ${expenses.length.toLocaleString()} transactions`
              : `${expenses.length.toLocaleString()} transactions · newest first`}
          </p>
        </div>
        {expenses.length > 0 && !dataUnavailable && (
          <button
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.05]"
            onClick={onAddExpense}
            type="button"
          >
            <Plus aria-hidden="true" className="text-emerald" size={16} />
            Add expense
          </button>
        )}
      </div>

      {!dataUnavailable && expenses.length > 0 && (
        <div className="grid gap-3 border-b border-white/[0.07] px-5 py-4 sm:grid-cols-[minmax(0,1fr)_200px] sm:px-6">
          <label className="relative block">
            <span className="sr-only">Search expenses</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              size={16}
            />
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-background/80 pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-emerald/60"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, notes or category"
              type="search"
              value={search}
            />
          </label>
          <label className="sr-only" htmlFor="expense-category-filter">
            Filter by category
          </label>
          <select
            className="h-11 w-full rounded-xl border border-white/10 bg-background/80 px-3 text-sm text-foreground outline-none transition-colors focus:border-emerald/60"
            id="expense-category-filter"
            onChange={(event) => setCategoryFilter(event.target.value)}
            value={categoryFilter}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {dataUnavailable ? (
        <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
          <ReceiptText aria-hidden="true" className="mb-3 text-muted" size={21} />
          <h3 className="font-medium text-foreground">History unavailable</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            Your expense records could not be loaded. Retry the request above to
            see your latest history.
          </p>
        </div>
      ) : expenses.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-emerald/15 bg-emerald/[0.07] text-emerald">
            <ReceiptText aria-hidden="true" size={21} />
          </span>
          <h3 className="font-medium text-foreground">No expenses yet</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            Add your first expense to start seeing where your money goes.
          </p>
          <button
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-emerald px-4 text-sm font-semibold text-[#04120c] hover:bg-emerald/90"
            onClick={onAddExpense}
            type="button"
          >
            Add your first expense <ArrowUpRight aria-hidden="true" size={15} />
          </button>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
          <Search aria-hidden="true" className="mb-3 text-muted" size={21} />
          <h3 className="font-medium text-foreground">No matching expenses</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            Try a different search or category filter.
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-white/[0.06] md:hidden">
            {filteredExpenses.map((expense) => {
              const category = categoriesById.get(expense.category_id)
              const isDeleting = deletingExpenseId === expense.id

              return (
                <article className="px-5 py-4" key={expense.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-foreground">
                        {expense.title}
                      </h3>
                      {expense.description && (
                        <p className="mt-1 truncate text-xs text-muted">
                          {expense.description}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <CategoryBadge
                          color={category?.color ?? '#10B981'}
                          name={category?.name ?? 'Unknown category'}
                        />
                        <time
                          className="text-xs text-muted"
                          dateTime={expense.expense_date}
                        >
                          {format(parseISO(expense.expense_date), 'MMM d, yyyy')}
                        </time>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      {formatCurrency(expense.amount)}
                    </p>
                  </div>
                  <div className="mt-3 flex justify-end gap-1">
                    <ActionButton
                      label={`Edit ${expense.title}`}
                      onClick={() => onEditExpense(expense)}
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </ActionButton>
                    <ActionButton
                      disabled={isDeleting}
                      label={`Delete ${expense.title}`}
                      onClick={() => onDeleteExpense(expense)}
                      destructive
                    >
                      <Trash2 aria-hidden="true" size={15} />
                    </ActionButton>
                  </div>
                </article>
              )
            })}
          </div>

          <div
            aria-label="Expense history table"
            className="hidden overflow-x-auto md:block"
            tabIndex={0}
          >
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.07] text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                  <th className="px-6 py-3.5" scope="col">Expense</th>
                  <th className="px-4 py-3.5" scope="col">Category</th>
                  <th className="px-4 py-3.5" scope="col">Date</th>
                  <th className="px-4 py-3.5 text-right" scope="col">Amount</th>
                  <th className="px-6 py-3.5 text-right" scope="col">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredExpenses.map((expense) => {
                  const category = categoriesById.get(expense.category_id)
                  const isDeleting = deletingExpenseId === expense.id

                  return (
                    <tr
                      className="transition-colors hover:bg-white/[0.02]"
                      key={expense.id}
                    >
                      <td className="max-w-72 px-6 py-4">
                        <p className="truncate text-sm font-medium text-foreground">
                          {expense.title}
                        </p>
                        {expense.description && (
                          <p className="mt-1 truncate text-xs text-muted">
                            {expense.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <CategoryBadge
                          color={category?.color ?? '#10B981'}
                          name={category?.name ?? 'Unknown category'}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted">
                        <time dateTime={expense.expense_date}>
                          {format(parseISO(expense.expense_date), 'MMM d, yyyy')}
                        </time>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-semibold tabular-nums text-foreground">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <ActionButton
                            label={`Edit ${expense.title}`}
                            onClick={() => onEditExpense(expense)}
                          >
                            <Pencil aria-hidden="true" size={15} />
                          </ActionButton>
                          <ActionButton
                            disabled={isDeleting}
                            label={`Delete ${expense.title}`}
                            onClick={() => onDeleteExpense(expense)}
                            destructive
                          >
                            <Trash2 aria-hidden="true" size={15} />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

interface ActionButtonProps {
  label: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
  children: ReactNode
}

function ActionButton({
  label,
  onClick,
  disabled = false,
  destructive = false,
  children,
}: ActionButtonProps) {
  return (
    <button
      aria-label={label}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        destructive
          ? 'text-muted hover:bg-rose-400/10 hover:text-rose-300'
          : 'text-muted hover:bg-white/[0.06] hover:text-foreground'
      }`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}
