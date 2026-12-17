import {
  CategoryBreakdownChart,
  DailySpendingChart,
  MonthlySpendingChart,
  SpendingTrendChart,
  YearlySpendingChart,
} from './SpendingCharts'
import type {
  CategorySpending,
  SpendingPoint,
} from '../../utils/analytics'

interface ReportsChartsProps {
  categoryData: CategorySpending[]
  totalAmount: number
  dailyData: SpendingPoint[]
  dailyWindow: number
  onDailyWindowChange: (days: number) => void
  trendData: SpendingPoint[]
  trendUnit: 'day' | 'month'
  monthlyData: SpendingPoint[]
  yearlyData: SpendingPoint[]
}

export function ReportsCharts({
  categoryData,
  totalAmount,
  dailyData,
  dailyWindow,
  onDailyWindowChange,
  trendData,
  trendUnit,
  monthlyData,
  yearlyData,
}: ReportsChartsProps) {
  return (
    <section
      aria-label="Spending charts"
      className="mt-5 grid gap-5 xl:grid-cols-2"
    >
      <CategoryBreakdownChart data={categoryData} totalAmount={totalAmount} />
      <DailySpendingChart
        data={dailyData}
        onWindowDaysChange={onDailyWindowChange}
        windowDays={dailyWindow}
      />
      <SpendingTrendChart data={trendData} unit={trendUnit} />
      <MonthlySpendingChart data={monthlyData} />
      <YearlySpendingChart data={yearlyData} />
    </section>
  )
}
