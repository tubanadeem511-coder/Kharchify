import {
  BarChart3,
  CalendarDays,
  CircleAlert,
  FileJson,
  FileSpreadsheet,
  ReceiptText,
  RotateCw,
  Tags,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { lazy, Suspense, useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { AnalyticsPanel } from '../components/analytics/AnalyticsPanel'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import { useAuth } from '../contexts/useAuth'
import { useExpenseData } from '../hooks/useExpenseData'
import { formatCurrency } from '../utils/currency'
import {
  filterExpensesByRange,
  getAnalyticsSummary,
  getDateRange,
  getMonthComparison,
  groupExpensesByDay,
  groupExpensesByMonth,
  groupExpensesByYear,
  groupExpensesForTrend,
} from '../utils/analytics'
import type { ReportPeriod } from '../utils/analytics'
import {
  buildExpensesCsv,
  buildExpensesJson,
  downloadReport,
  getExpenseExportRows,
} from '../utils/exportReports'

const ReportsCharts = lazy(() =>
  import('../components/analytics/ReportsCharts').then((module) => ({
    default: module.ReportsCharts,
  })),
)

const periodOptions: { value: ReportPeriod; label: string }[] = [
  { value: 'last7Days', label: 'Last 7 days' },
  { value: 'last30Days', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
  { value: 'thisYear', label: 'This year' },
  { value: 'allTime', label: 'All time' },
  { value: 'custom', label: 'Custom range' },
]

function dateInputValue(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

function formatRangeLabel(startDate: string, endDate: string): string {
  const start = parseISO(startDate)
  const end = parseISO(endDate)
  if (!isValid(start) || !isValid(end)) {
    return 'Choose a valid date range'
  }
  if (startDate === endDate) {
    return format(start, 'MMMM d, yyyy')
  }
  return `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')}`
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon
  label: string
  value: string
  detail: string
}) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-xl border border-emerald/15 bg-emerald/[0.08] text-emerald">
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-4 truncate text-xl font-semibold tracking-[-0.035em] tabular-nums text-foreground sm:text-2xl">
        {value}
      </p>
      <p className="mt-1.5 truncate text-xs text-muted">{detail}</p>
    </article>
  )
}

function InsightRow({
  label,
  value,
  detail,
}: {
  label: string
  value: string
  detail: string
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-3 last:border-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-1 truncate text-sm font-medium text-foreground">{value}</p>
      </div>
      <p className="shrink-0 pt-1 text-right text-xs tabular-nums text-muted">
        {detail}
      </p>
    </div>
  )
}

function SummaryTable({
  columns,
  rows,
  emptyMessage,
}: {
  columns: string[]
  rows: { key: string; cells: string[] }[]
  emptyMessage: string
}) {
  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">{emptyMessage}</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[380px] text-left text-xs">
        <thead>
          <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-[0.12em] text-muted">
            {columns.map((column) => (
              <th className="px-3 py-3 font-medium first:pl-1 last:text-right" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="border-b border-white/[0.05] last:border-0" key={row.key}>
              {row.cells.map((cell, index) => (
                <td
                  className={`px-3 py-3 text-foreground first:pl-1 ${index === row.cells.length - 1 ? 'text-right tabular-nums' : ''}`}
                  key={`${row.key}-${index}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ReportsPage() {
  const { user } = useAuth()
  const {
    categories,
    expenses,
    loading,
    error,
    refresh,
  } = useExpenseData()
  const [today] = useState(() => new Date())
  const [period, setPeriod] = useState<ReportPeriod>('last30Days')
  const [customStart, setCustomStart] = useState(() =>
    dateInputValue(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)),
  )
  const [customEnd, setCustomEnd] = useState(() => dateInputValue(today))
  const [dailyWindow, setDailyWindow] = useState(30)
  const [exportMessage, setExportMessage] = useState('')

  const range = useMemo(
    () => getDateRange(period, expenses, today, customStart, customEnd),
    [period, expenses, today, customStart, customEnd],
  )
  const filteredExpenses = useMemo(
    () => filterExpensesByRange(expenses, range),
    [expenses, range],
  )
  const summary = useMemo(
    () =>
      range
        ? getAnalyticsSummary(filteredExpenses, categories, range)
        : null,
    [filteredExpenses, categories, range],
  )
  const dailyData = useMemo(
    () => (range ? groupExpensesByDay(filteredExpenses, range, dailyWindow) : []),
    [filteredExpenses, range, dailyWindow],
  )
  const monthlyData = useMemo(
    () => groupExpensesByMonth(filteredExpenses),
    [filteredExpenses],
  )
  const monthlyTransactionCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const expense of filteredExpenses) {
      const month = expense.expense_date.slice(0, 7)
      counts.set(month, (counts.get(month) ?? 0) + 1)
    }
    return counts
  }, [filteredExpenses])
  const yearlyData = useMemo(
    () => groupExpensesByYear(filteredExpenses),
    [filteredExpenses],
  )
  const trend = useMemo(
    () =>
      range
        ? groupExpensesForTrend(filteredExpenses, range)
        : { points: [], unit: 'day' as const },
    [filteredExpenses, range],
  )
  const monthComparison = useMemo(
    () => getMonthComparison(expenses, today),
    [expenses, today],
  )
  const exportRows = useMemo(
    () => getExpenseExportRows(filteredExpenses, categories),
    [filteredExpenses, categories],
  )

  if (!user) {
    return <Navigate replace to="/login" />
  }
  if (loading) {
    return <LoadingScreen />
  }

  function exportFile(type: 'csv' | 'json') {
    if (exportRows.length === 0) {
      return
    }
    if (type === 'csv') {
      downloadReport(
        buildExpensesCsv(exportRows),
        'csv',
        'text/csv',
        today,
      )
    } else {
      downloadReport(
        buildExpensesJson(exportRows),
        'json',
        'application/json',
        today,
      )
    }
    setExportMessage(
      `${type.toUpperCase()} report downloaded (${exportRows.length} ${exportRows.length === 1 ? 'expense' : 'expenses'}).`,
    )
  }

  const rangeLabel = range
    ? formatRangeLabel(range.startDate, range.endDate)
    : 'Choose a valid date range'
  const comparisonDetail =
    monthComparison.percentageChange === null
      ? monthComparison.currentAmount === 0
        ? 'No spending this month'
        : 'No previous-month baseline'
      : `${Math.abs(monthComparison.percentageChange).toFixed(1)}% ${monthComparison.percentageChange > 0 ? 'higher' : monthComparison.percentageChange < 0 ? 'lower' : 'unchanged'} than last month`
  const comparisonDirection =
    monthComparison.difference > 0
      ? 'increase'
      : monthComparison.difference < 0
        ? 'decrease'
        : 'no change'

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.07] bg-background/95 px-5 py-7 backdrop-blur-xl lg:flex">
        <Link
          aria-label="Kharchify dashboard"
          className="mb-12 flex items-center gap-3 px-2"
          to="/app"
        >
          <span className="flex size-10 items-center justify-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald">
            <Wallet aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          <span className="text-[15px] font-semibold tracking-[0.04em]">
            kharchify
          </span>
        </Link>
        <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/60">
          Workspace
        </p>
        <nav aria-label="Workspace" className="mt-3 space-y-1">
          <Link
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
            to="/app"
          >
            <ReceiptText aria-hidden="true" size={17} />
            Overview
          </Link>
          <Link
            aria-current="page"
            className="flex h-11 items-center gap-3 rounded-xl bg-emerald/[0.09] px-3 text-sm font-medium text-emerald"
            to="/reports"
          >
            <BarChart3 aria-hidden="true" size={17} />
            Analytics & reports
          </Link>
        </nav>
        <div className="mt-auto rounded-2xl border border-emerald/10 bg-emerald/[0.045] p-4">
          <p className="text-xs font-medium text-foreground">Your numbers, clearly.</p>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            Reports are calculated from your account&apos;s expense history.
          </p>
        </div>
        <p className="mt-5 truncate border-t border-white/[0.07] pt-5 text-xs text-muted">
          {user.email}
        </p>
      </aside>

      <main className="min-h-screen lg:pl-64">
        <div className="mx-auto max-w-[1480px] px-4 py-5 sm:px-7 sm:py-7 xl:px-10">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <Link className="mb-3 inline-flex text-xs text-muted hover:text-foreground lg:hidden" to="/app">
                ← Back to dashboard
              </Link>
              <p className="text-xs font-medium text-muted">
                Kharchify / Analytics
              </p>
              <h1 className="mt-1 text-[1.65rem] font-medium tracking-[-0.045em] sm:text-3xl">
                Analytics & reports
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Understand your spending with a clear view of your history.
              </p>
            </div>
            <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
              <label className="min-w-44 flex-1 text-xs text-muted sm:flex-none">
                Reporting period
                <select
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-surface px-3 text-sm text-foreground outline-none focus:border-emerald/50 sm:w-44"
                  onChange={(event) => setPeriod(event.target.value as ReportPeriod)}
                  value={period}
                >
                  {periodOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                disabled={exportRows.length === 0 || !range}
                onClick={() => exportFile('csv')}
                type="button"
              >
                <FileSpreadsheet aria-hidden="true" size={15} />
                <span>CSV</span>
              </button>
              <button
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                disabled={exportRows.length === 0 || !range}
                onClick={() => exportFile('json')}
                type="button"
              >
                <FileJson aria-hidden="true" size={15} />
                <span>JSON</span>
              </button>
            </div>
          </header>

          {period === 'custom' && (
            <section
              aria-label="Custom date range"
              className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-white/[0.08] bg-surface p-4"
            >
              <label className="min-w-36 flex-1 text-xs text-muted sm:flex-none">
                From
                <input
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-background px-3 text-sm text-foreground outline-none focus:border-emerald/50"
                  max={customEnd || undefined}
                  onChange={(event) => setCustomStart(event.target.value)}
                  type="date"
                  value={customStart}
                />
              </label>
              <label className="min-w-36 flex-1 text-xs text-muted sm:flex-none">
                To
                <input
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-background px-3 text-sm text-foreground outline-none focus:border-emerald/50"
                  min={customStart || undefined}
                  onChange={(event) => setCustomEnd(event.target.value)}
                  type="date"
                  value={customEnd}
                />
              </label>
              <span className="pb-2 text-xs text-muted">
                {range ? rangeLabel : 'End date must be on or after start date.'}
              </span>
            </section>
          )}

          {error && (
            <div
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm text-rose-200"
              role="alert"
            >
              <span className="inline-flex items-center gap-2">
                <CircleAlert aria-hidden="true" size={16} />
                {error}
              </span>
              <button
                className="inline-flex items-center gap-2 font-medium underline underline-offset-4"
                onClick={() => void refresh(true)}
                type="button"
              >
                <RotateCw aria-hidden="true" size={14} />
                Try again
              </button>
            </div>
          )}

          {exportMessage && (
            <div
              aria-live="polite"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald/20 bg-emerald/[0.07] px-4 py-3 text-sm text-emerald-100"
            >
              <span>{exportMessage}</span>
              <button
                aria-label="Dismiss export message"
                className="text-emerald/70 hover:text-emerald"
                onClick={() => setExportMessage('')}
                type="button"
              >
                ×
              </button>
            </div>
          )}

          {!error && range && summary && (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-xs text-muted">
                  <CalendarDays aria-hidden="true" size={14} />
                  {rangeLabel}
                </p>
                <p className="text-xs text-muted">
                  {filteredExpenses.length.toLocaleString()} transactions
                </p>
              </div>

              {filteredExpenses.length === 0 ? (
                <section className="mb-6 rounded-2xl border border-white/[0.08] bg-surface px-6 py-14 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-emerald/15 bg-emerald/[0.08] text-emerald">
                    <BarChart3 aria-hidden="true" size={21} />
                  </span>
                  <h2 className="mt-4 text-base font-medium text-foreground">
                    No expenses in this period
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted">
                    Try another date range. Once you have expenses in the selected
                    period, your charts and reports will appear here.
                  </p>
                </section>
              ) : (
                <>
                  <section
                    aria-label="Analytics summary"
                    className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                  >
                    <MetricCard
                      detail="For selected period"
                      icon={Wallet}
                      label="Total spending"
                      value={formatCurrency(summary.totalAmount)}
                    />
                    <MetricCard
                      detail="Per calendar day in range"
                      icon={TrendingUp}
                      label="Average daily spending"
                      value={formatCurrency(summary.averageDailyAmount)}
                    />
                    <MetricCard
                      detail={
                        summary.highestSpendingDay?.label ?? 'No recorded spending'
                      }
                      icon={CalendarDays}
                      label="Highest spending day"
                      value={
                        summary.highestSpendingDay
                          ? formatCurrency(summary.highestSpendingDay.amount)
                          : formatCurrency(0)
                      }
                    />
                    <MetricCard
                      detail="For selected period"
                      icon={ReceiptText}
                      label="Total transactions"
                      value={summary.transactionCount.toLocaleString()}
                    />
                  </section>

                  <section className="mt-5">
                    <AnalyticsPanel
                      description="Calculated from your recorded expenses"
                      title="Financial insights"
                    >
                      <InsightRow
                        detail={
                          summary.highestSpendingCategory
                            ? formatCurrency(summary.highestSpendingCategory.amount)
                            : '—'
                        }
                        label="Highest spending category"
                        value={summary.highestSpendingCategory?.name ?? 'No data'}
                      />
                      <InsightRow
                        detail={
                          summary.lowestSpendingCategory
                            ? formatCurrency(summary.lowestSpendingCategory.amount)
                            : '—'
                        }
                        label="Lowest spending category"
                        value={summary.lowestSpendingCategory?.name ?? 'No data'}
                      />
                      <InsightRow
                        detail={
                          summary.mostUsedCategory
                            ? `${summary.mostUsedCategory.transactions} transactions`
                            : '—'
                        }
                        label="Most-used category"
                        value={summary.mostUsedCategory?.name ?? 'No data'}
                      />
                      <InsightRow
                        detail={
                          summary.highestSpendingDay
                            ? formatCurrency(summary.highestSpendingDay.amount)
                            : '—'
                        }
                        label="Most expensive day"
                        value={summary.highestSpendingDay?.label ?? 'No data'}
                      />
                      <InsightRow
                        detail={`${formatCurrency(summary.averageTransactionAmount)} per transaction`}
                        label="Average transaction amount"
                        value={`${summary.transactionCount.toLocaleString()} total`}
                      />
                      <InsightRow
                        detail={`${formatCurrency(Math.abs(monthComparison.difference))} ${comparisonDirection}`}
                        label="This month vs last month"
                        value={comparisonDetail}
                      />
                    </AnalyticsPanel>
                  </section>

                  <Suspense
                    fallback={
                      <div
                        className="mt-5 rounded-2xl border border-white/[0.08] bg-surface px-5 py-8 text-center text-sm text-muted"
                        role="status"
                      >
                        Loading report charts…
                      </div>
                    }
                  >
                    <ReportsCharts
                      categoryData={summary.categorySpending}
                      dailyData={dailyData}
                      dailyWindow={dailyWindow}
                      monthlyData={monthlyData}
                      onDailyWindowChange={setDailyWindow}
                      totalAmount={summary.totalAmount}
                      trendData={trend.points}
                      trendUnit={trend.unit}
                      yearlyData={yearlyData}
                    />
                  </Suspense>

                  <section className="mt-5">
                    <AnalyticsPanel
                      description="Expense totals and transaction counts for the selected period"
                      title="Period report"
                    >
                      <div className="mb-5 grid gap-3 sm:grid-cols-3">
                        <ReportStat
                          icon={Wallet}
                          label="Total expenses"
                          value={formatCurrency(summary.totalAmount)}
                        />
                        <ReportStat
                          icon={ReceiptText}
                          label="Transactions"
                          value={summary.transactionCount.toLocaleString()}
                        />
                        <ReportStat
                          icon={Tags}
                          label="Average per transaction"
                          value={formatCurrency(summary.averageTransactionAmount)}
                        />
                      </div>
                      <div className="grid gap-6 xl:grid-cols-2">
                        <div>
                          <h3 className="mb-2 text-sm font-medium text-foreground">
                            Category-wise spending
                          </h3>
                          <SummaryTable
                            columns={['Category', 'Transactions', 'Total']}
                            emptyMessage="No category data for this period."
                            rows={summary.categorySpending.map((category) => ({
                              key: category.id,
                              cells: [
                                category.name,
                                category.transactions.toLocaleString(),
                                formatCurrency(category.amount),
                              ],
                            }))}
                          />
                        </div>
                        <div>
                          <h3 className="mb-2 text-sm font-medium text-foreground">
                            Monthly spending summary
                          </h3>
                          <SummaryTable
                            columns={['Month', 'Transactions', 'Total']}
                            emptyMessage="No monthly data for this period."
                            rows={monthlyData.map((month) => ({
                              key: month.key,
                              cells: [
                                month.label,
                                (monthlyTransactionCounts.get(month.key) ?? 0).toLocaleString(),
                                formatCurrency(month.amount),
                              ],
                            }))}
                          />
                        </div>
                      </div>
                    </AnalyticsPanel>
                  </section>

                </>
              )}
            </>
          )}
          {!error && !range && (
            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-5 text-sm text-amber-100" role="alert">
              Select a valid custom date range. The end date must be on or after the start date.
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function ReportStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-background/60 p-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald/[0.08] text-emerald">
        <Icon aria-hidden="true" size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-muted">{label}</p>
        <p className="mt-1 truncate text-sm font-medium tabular-nums text-foreground">
          {value}
        </p>
      </div>
    </div>
  )
}
