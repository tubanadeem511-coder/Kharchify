import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleAlert,
  LayoutDashboard,
  LogOut,
  Plus,
  ReceiptText,
  Tag,
  WalletCards,
} from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CategoryManager } from '../components/expenses/CategoryManager'
import { ExpenseForm } from '../components/expenses/ExpenseForm'
import { ExpenseHistory } from '../components/expenses/ExpenseHistory'
import { SummaryCard } from '../components/expenses/SummaryCard'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import { Modal } from '../components/ui/Modal'
import { useAuth } from '../contexts/useAuth'
import { useExpenseData } from '../hooks/useExpenseData'
import {
  createExpense,
  deleteExpense,
  getFriendlyDataError,
  updateExpense,
} from '../services/expenses'
import type { Category, Expense, ExpenseInput } from '../types/database'
import { formatCurrency } from '../utils/currency'
import { calculateExpenseStats } from '../utils/expenseStats'

type ExpenseFormTarget = 'new' | Expense | null

export function AppHomePage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const {
    categories,
    expenses,
    loading,
    error: loadError,
    refresh,
  } = useExpenseData()
  const [expenseFormTarget, setExpenseFormTarget] =
    useState<ExpenseFormTarget>(null)
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(
    null,
  )
  const [signOutBusy, setSignOutBusy] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [notice, setNotice] = useState('')
  const [today] = useState(() => new Date())

  if (!user) {
    return <Navigate replace to="/login" />
  }
  if (loading) {
    return <LoadingScreen />
  }

  const stats = calculateExpenseStats(expenses, today)
  const currentDate = format(today, 'EEEE, MMMM d, yyyy')

  function openNewExpense() {
    setNotice('')
    setExpenseFormTarget('new')
  }

  async function saveExpense(values: ExpenseInput) {
    if (!user?.id) {
      throw new Error('Your session has ended. Sign in again to continue.')
    }

    const isNew = expenseFormTarget === 'new'
    if (isNew) {
      await createExpense(user.id, values)
    } else if (expenseFormTarget) {
      await updateExpense(user.id, expenseFormTarget.id, values)
    } else {
      return
    }

    setExpenseFormTarget(null)
    await refresh()
    setNotice(isNew ? 'Expense added successfully.' : 'Expense updated.')
  }

  async function confirmDeleteExpense() {
    if (!user?.id || !deleteTarget) {
      return
    }

    setDeleteError('')
    setDeletingExpenseId(deleteTarget.id)
    try {
      await deleteExpense(user.id, deleteTarget.id)
      setDeleteTarget(null)
      await refresh()
      setNotice('Expense deleted.')
    } catch (deleteFailure) {
      setDeleteError(
        getFriendlyDataError(
          deleteFailure,
          'We could not delete this expense. Please try again.',
        ),
      )
    } finally {
      setDeletingExpenseId(null)
    }
  }

  async function handleSignOut() {
    setSignOutError('')
    setSignOutBusy(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (signOutFailure) {
      setSignOutError(
        signOutFailure instanceof Error
          ? signOutFailure.message
          : 'We could not sign you out. Please try again.',
      )
    } finally {
      setSignOutBusy(false)
    }
  }

  function scrollToCategories() {
    setExpenseFormTarget(null)
    document.getElementById('categories')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.07] bg-background/95 px-5 py-7 backdrop-blur-xl lg:flex">
        <a
          aria-label="Kharchify dashboard"
          className="mb-12 flex items-center gap-3 px-2"
          href="#overview"
        >
          <span className="flex size-10 items-center justify-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald">
            <WalletCards aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          <span className="text-[15px] font-semibold tracking-[0.04em]">
            kharchify
          </span>
        </a>

        <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/60">
          Workspace
        </p>
        <nav aria-label="Dashboard" className="mt-3 space-y-1">
          <SideNavLink href="#overview" icon={LayoutDashboard} label="Overview" />
          <SideNavLink href="#expenses" icon={ReceiptText} label="Expenses" />
          <SideNavLink href="#categories" icon={Tag} label="Categories" />
          <Link
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
            to="/reports"
          >
            <ChartNoAxesCombined aria-hidden="true" size={17} strokeWidth={1.8} />
            Analytics & reports
          </Link>
        </nav>

        <div className="mt-auto rounded-2xl border border-emerald/10 bg-emerald/[0.045] p-4">
          <p className="text-xs font-medium text-foreground">A little more clarity.</p>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            Every entry is private to your account.
          </p>
        </div>

        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <p className="truncate px-2 text-xs text-muted">{user?.email}</p>
          <button
            className="mt-3 inline-flex h-10 w-full items-center gap-2 rounded-xl px-2 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground disabled:opacity-50"
            disabled={signOutBusy}
            onClick={() => void handleSignOut()}
            type="button"
          >
            <LogOut aria-hidden="true" size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="app-shell min-h-screen lg:pl-64">
        <div className="mx-auto max-w-[1480px] px-4 py-5 sm:px-7 sm:py-7 xl:px-10">
          <header
            className="mb-8 flex flex-wrap items-center justify-between gap-4"
            id="overview"
          >
            <div className="flex items-center gap-3 lg:hidden">
              <span className="flex size-10 items-center justify-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald">
                <WalletCards aria-hidden="true" size={20} strokeWidth={1.8} />
              </span>
              <span className="text-[15px] font-semibold tracking-[0.04em]">
                kharchify
              </span>
            </div>
            <div className="order-3 w-full lg:order-1 lg:w-auto">
              <p className="text-xs font-medium text-muted">{currentDate}</p>
              <h1 className="mt-1 text-[1.65rem] font-medium tracking-[-0.045em] sm:text-3xl">
                Your money, in focus.
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                A clear picture of your spending, all in one place.
              </p>
            </div>
            <div className="order-2 ml-auto flex items-center gap-2 lg:order-2">
              <Link
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 px-3 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground lg:hidden"
                to="/reports"
              >
                <ChartNoAxesCombined aria-hidden="true" size={16} />
                <span>Reports</span>
              </Link>
              <button
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald px-4 text-sm font-semibold text-[#04120c] shadow-[0_8px_24px_rgba(16,185,129,0.12)] transition-colors hover:bg-emerald/90 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={Boolean(loadError)}
                onClick={openNewExpense}
                type="button"
              >
                <Plus aria-hidden="true" size={17} />
                <span className="hidden sm:inline">Add expense</span>
                <span className="sm:hidden">Add</span>
              </button>
              <button
                aria-label="Sign out"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 text-muted hover:bg-white/[0.04] hover:text-foreground lg:hidden"
                disabled={signOutBusy}
                onClick={() => void handleSignOut()}
                type="button"
              >
                <LogOut aria-hidden="true" size={17} />
              </button>
            </div>
          </header>

          <nav
            aria-label="Dashboard sections"
            className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden"
          >
            <a
              className="inline-flex h-10 shrink-0 items-center rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
              href="#overview"
            >
              Overview
            </a>
            <a
              className="inline-flex h-10 shrink-0 items-center rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
              href="#expenses"
            >
              Expenses
            </a>
            <a
              className="inline-flex h-10 shrink-0 items-center rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
              href="#categories"
            >
              Categories
            </a>
            <Link
              className="inline-flex h-10 shrink-0 items-center rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
              to="/reports"
            >
              Analytics
            </Link>
          </nav>

          {(notice || signOutError) && (
            <div className="mb-6 space-y-3">
              {notice && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald/20 bg-emerald/[0.07] px-4 py-3 text-sm text-emerald-100">
                  <span>{notice}</span>
                  <button
                    aria-label="Dismiss message"
                    className="text-emerald/70 hover:text-emerald"
                    onClick={() => setNotice('')}
                    type="button"
                  >
                    ×
                  </button>
                </div>
              )}
              {signOutError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm text-rose-200">
                  <CircleAlert aria-hidden="true" size={16} />
                  {signOutError}
                </div>
              )}
            </div>
          )}

          {loadError && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm text-rose-200">
              <span className="inline-flex items-center gap-2">
                <CircleAlert aria-hidden="true" size={16} />
                {loadError}
              </span>
              <button
                className="font-medium underline underline-offset-4"
                onClick={() => void refresh(true)}
                type="button"
              >
                Try again
              </button>
            </div>
          )}

          <section aria-label="Expense summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
            <SummaryCard
              accent="emerald"
              hint="Recorded for today"
              icon={CalendarDays}
              label="Today's Expenses"
              value={loadError ? '—' : formatCurrency(stats.todayAmount)}
            />
            <SummaryCard
              accent="blue"
              hint={format(today, 'MMMM yyyy')}
              icon={ChartNoAxesCombined}
              label="This Month's Expenses"
              value={loadError ? '—' : formatCurrency(stats.monthAmount)}
            />
            <SummaryCard
              accent="violet"
              hint="Across all recorded dates"
              icon={WalletCards}
              label="Total Expenses"
              value={loadError ? '—' : formatCurrency(stats.totalAmount)}
            />
            <SummaryCard
              accent="amber"
              hint="Across all recorded dates"
              icon={ReceiptText}
              label="Total Transactions"
              value={loadError ? '—' : stats.transactionCount.toLocaleString()}
            />
          </section>

          <div className="mt-7 grid gap-6 2xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
            <ExpenseHistory
              categories={categories}
              deletingExpenseId={deletingExpenseId}
              dataUnavailable={Boolean(loadError)}
              expenses={expenses}
              onAddExpense={openNewExpense}
              onDeleteExpense={(expense) => {
                setDeleteError('')
                setDeleteTarget(expense)
              }}
              onEditExpense={(expense) => {
                setNotice('')
                setExpenseFormTarget(expense)
              }}
            />
            <CategoryManager
              categories={categories}
              dataUnavailable={Boolean(loadError)}
              onChanged={() => refresh()}
              onNotify={setNotice}
              userId={user.id}
            />
          </div>
        </div>
      </main>

      {expenseFormTarget && (
        <ExpenseDialog
          categories={categories}
          initialExpense={
            expenseFormTarget === 'new' ? undefined : expenseFormTarget
          }
          onCancel={() => setExpenseFormTarget(null)}
          onManageCategories={scrollToCategories}
          onSave={saveExpense}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          busy={deletingExpenseId === deleteTarget.id}
          confirmLabel="Delete expense"
          description={`Delete “${deleteTarget.title}” (${formatCurrency(deleteTarget.amount)})? This action cannot be undone.`}
          error={deleteError}
          onCancel={() => {
            if (!deletingExpenseId) {
              setDeleteTarget(null)
              setDeleteError('')
            }
          }}
          onConfirm={() => void confirmDeleteExpense()}
          title="Delete this expense?"
        />
      )}
    </div>
  )
}

interface ExpenseDialogProps {
  categories: Category[]
  initialExpense?: Expense
  onSave: (values: ExpenseInput) => Promise<void>
  onCancel: () => void
  onManageCategories: () => void
}

function ExpenseDialog({
  categories,
  initialExpense,
  onSave,
  onCancel,
  onManageCategories,
}: ExpenseDialogProps) {
  return (
    <Modal
      onClose={onCancel}
      title={initialExpense ? 'Edit expense' : 'Add an expense'}
      width="max-w-2xl"
    >
      <ExpenseForm
        categories={categories}
        initialExpense={initialExpense}
        onCancel={onCancel}
        onManageCategories={onManageCategories}
        onSave={onSave}
      />
    </Modal>
  )
}

interface SideNavLinkProps {
  href: string
  icon: LucideIcon
  label: string
}

function SideNavLink({ href, icon: Icon, label }: SideNavLinkProps) {
  return (
    <a
      className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
      href={href}
    >
      <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
      {label}
    </a>
  )
}
