import { CalendarDays, FileText, Tag, Wallet } from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { useState, type FormEvent } from 'react'
import type { Category, Expense, ExpenseInput } from '../../types/database'
import { getFriendlyDataError } from '../../services/expenses'
import { FormFeedback } from '../auth/FormFeedback'
import { FormField } from '../auth/FormField'
import { SubmitButton } from '../auth/SubmitButton'

interface ExpenseFormProps {
  categories: Category[]
  initialExpense?: Expense
  onSave: (values: ExpenseInput) => Promise<void>
  onCancel: () => void
  onManageCategories: () => void
}

function getToday(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function ExpenseForm({
  categories,
  initialExpense,
  onSave,
  onCancel,
  onManageCategories,
}: ExpenseFormProps) {
  const [title, setTitle] = useState(initialExpense?.title ?? '')
  const [amount, setAmount] = useState(
    initialExpense ? initialExpense.amount.toFixed(2) : '',
  )
  const [categoryId, setCategoryId] = useState(
    initialExpense?.category_id ?? '',
  )
  const [expenseDate, setExpenseDate] = useState(
    initialExpense?.expense_date ?? getToday(),
  )
  const [description, setDescription] = useState(
    initialExpense?.description ?? '',
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const trimmedTitle = title.trim()
    const parsedAmount = Number(amount)
    const amountIsValid =
      /^\d+(?:\.\d{1,2})?$/.test(amount.trim()) &&
      Number.isFinite(parsedAmount) &&
      parsedAmount > 0 &&
      parsedAmount <= 9_999_999_999.99
    const parsedDate = parseISO(expenseDate)

    if (!trimmedTitle || trimmedTitle.length > 160) {
      setError('Enter an expense title between 1 and 160 characters.')
      return
    }
    if (!amountIsValid) {
      setError('Enter an amount greater than zero with up to 2 decimal places.')
      return
    }
    if (!categories.some((category) => category.id === categoryId)) {
      setError('Choose one of your saved categories.')
      return
    }
    if (!isValid(parsedDate) || format(parsedDate, 'yyyy-MM-dd') !== expenseDate) {
      setError('Choose a valid expense date.')
      return
    }
    if (description.trim().length > 2000) {
      setError('Notes cannot be longer than 2,000 characters.')
      return
    }

    setBusy(true)
    try {
      const amountInCents = Math.round(parsedAmount * 100)
      await onSave({
        title: trimmedTitle,
        amount: amountInCents / 100,
        category_id: categoryId,
        expense_date: expenseDate,
        description: description.trim() || null,
      })
    } catch (saveError) {
      setError(
        getFriendlyDataError(
          saveError,
          'We could not save this expense. Check the details and try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  if (categories.length === 0) {
    return (
      <div className="space-y-5">
        <FormFeedback
          kind="info"
          message="Create a category first so every expense can be organized."
        />
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            className="h-11 rounded-xl border border-white/10 px-4 text-sm font-medium text-foreground hover:bg-white/[0.05]"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-11 rounded-xl bg-emerald px-4 text-sm font-semibold text-[#04120c] hover:bg-emerald/90"
            onClick={onManageCategories}
            type="button"
          >
            Manage categories
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit}>
      {error && <FormFeedback kind="error" message={error} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          autoComplete="off"
          icon={Wallet}
          id="expense-amount"
          inputMode="decimal"
          label="Amount (PKR)"
          max="9999999999.99"
          min="0.01"
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
          required
          step="0.01"
          type="number"
          value={amount}
        />
        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-foreground/90"
            htmlFor="expense-category"
          >
            Category
          </label>
          <div className="relative">
            <Tag
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              size={17}
            />
            <select
              className="h-12 w-full appearance-none rounded-xl border border-white/10 bg-background/80 pl-10 pr-4 text-sm text-foreground outline-none transition-colors focus:border-emerald/60"
              id="expense-category"
              onChange={(event) => setCategoryId(event.target.value)}
              required
              value={categoryId}
            >
              <option className="bg-surface" value="">
                Select a category
              </option>
              {categories.map((category) => (
                <option
                  className="bg-surface"
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <FormField
        autoComplete="off"
        icon={FileText}
        id="expense-title"
        label="Expense title"
        maxLength={160}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What did you spend on?"
        required
        type="text"
        value={title}
      />
      <div className="space-y-2">
        <label
          className="block text-sm font-medium text-foreground/90"
          htmlFor="expense-date"
        >
          Expense date
        </label>
        <div className="relative">
          <CalendarDays
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            size={17}
          />
          <input
            className="h-12 w-full rounded-xl border border-white/10 bg-background/80 pl-10 pr-4 text-sm text-foreground outline-none transition-colors focus:border-emerald/60"
            id="expense-date"
            max="9999-12-31"
            onChange={(event) => setExpenseDate(event.target.value)}
            required
            type="date"
            value={expenseDate}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label
          className="block text-sm font-medium text-foreground/90"
          htmlFor="expense-notes"
        >
          Notes <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          className="min-h-24 w-full resize-y rounded-xl border border-white/10 bg-background/80 px-3.5 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted/55 focus:border-emerald/60"
          id="expense-notes"
          maxLength={2000}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add a note about this expense"
          value={description}
        />
      </div>
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <button
          className="h-11 rounded-xl border border-white/10 px-4 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.05]"
          disabled={busy}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <SubmitButton loading={busy}>
          {initialExpense ? 'Save changes' : 'Save expense'}
        </SubmitButton>
      </div>
    </form>
  )
}
