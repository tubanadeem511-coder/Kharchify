import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CategorySpending, SpendingPoint } from '../../utils/analytics'
import { formatCurrency } from '../../utils/currency'
import { AnalyticsPanel } from './AnalyticsPanel'

const axisTick = { fill: '#9CA9A1', fontSize: 11 }
const tooltipStyle = {
  backgroundColor: '#101713',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 12,
  color: '#F5F7F5',
  fontSize: 12,
}

function formatCompactCurrency(value: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

interface SpendingChartProps {
  data: SpendingPoint[]
}

function SpendingBars({
  data,
  color,
  barSize,
}: SpendingChartProps & { color: string; barSize?: number }) {
  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 4, left: 2 }}>
          <CartesianGrid
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="3 5"
            vertical={false}
          />
          <XAxis
            axisLine={false}
            dataKey="label"
            minTickGap={24}
            tick={axisTick}
            tickLine={false}
            tickMargin={10}
          />
          <YAxis
            axisLine={false}
            tick={axisTick}
            tickFormatter={formatCompactCurrency}
            tickLine={false}
            width={76}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatCurrency(Number(value ?? 0))}
            labelFormatter={(label) => String(label)}
            cursor={{ fill: 'rgba(255,255,255,0.035)' }}
          />
          <Bar
            dataKey="amount"
            fill={color}
            maxBarSize={barSize ?? 34}
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DailySpendingChart({
  data,
  windowDays,
  onWindowDaysChange,
}: SpendingChartProps & {
  windowDays: number
  onWindowDaysChange: (days: number) => void
}) {
  return (
    <AnalyticsPanel
      action={
        <label className="flex items-center gap-2 text-xs text-muted">
          Recent
          <select
            aria-label="Daily chart range"
            className="h-9 rounded-lg border border-white/10 bg-background px-2.5 text-xs text-foreground outline-none focus:border-emerald/50"
            onChange={(event) => onWindowDaysChange(Number(event.target.value))}
            value={windowDays}
          >
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
          </select>
        </label>
      }
      description="Daily totals within the selected period"
      title="Daily spending"
    >
      <SpendingBars barSize={20} color="#10B981" data={data} />
    </AnalyticsPanel>
  )
}

export function MonthlySpendingChart({ data }: SpendingChartProps) {
  return (
    <AnalyticsPanel
      description="Compare spending across months in this period"
      title="Monthly spending"
    >
      <SpendingBars barSize={38} color="#34D399" data={data} />
    </AnalyticsPanel>
  )
}

export function YearlySpendingChart({ data }: SpendingChartProps) {
  return (
    <AnalyticsPanel
      description="Annual totals from the selected records"
      title="Yearly spending"
    >
      <SpendingBars barSize={46} color="#6EE7B7" data={data} />
    </AnalyticsPanel>
  )
}

export function SpendingTrendChart({
  data,
  unit,
}: SpendingChartProps & { unit: 'day' | 'month' }) {
  return (
    <AnalyticsPanel
      description={`Spending trend by ${unit === 'day' ? 'day' : 'month'} in this period`}
      title="Spending trend"
    >
      <div className="h-[270px] w-full">
        <ResponsiveContainer height="100%" width="100%">
          <LineChart data={data} margin={{ top: 8, right: 10, bottom: 4, left: 2 }}>
            <CartesianGrid
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="3 5"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="label"
              minTickGap={24}
              tick={axisTick}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              axisLine={false}
              tick={axisTick}
              tickFormatter={formatCompactCurrency}
              tickLine={false}
              width={76}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => formatCurrency(Number(value ?? 0))}
              labelFormatter={(label) => String(label)}
            />
            <Line
              activeDot={{ fill: '#10B981', r: 5, stroke: '#080B09', strokeWidth: 2 }}
              dataKey="amount"
              dot={false}
              name="Spending"
              stroke="#10B981"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsPanel>
  )
}

export function CategoryBreakdownChart({
  data,
  totalAmount,
}: {
  data: CategorySpending[]
  totalAmount: number
}) {
  return (
    <AnalyticsPanel
      description="Share of spending by category in this period"
      title="Category breakdown"
    >
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(140px,0.9fr)]">
        <div className="relative mx-auto h-[250px] w-full max-w-[300px]">
          <ResponsiveContainer height="100%" width="100%">
            <PieChart>
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                labelFormatter={(label) => String(label)}
              />
              <Pie
                data={data}
                dataKey="amount"
                innerRadius={66}
                nameKey="name"
                outerRadius={94}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((category) => (
                  <Cell fill={category.color} key={category.id} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
              Total
            </span>
            <span className="mt-1 max-w-[125px] truncate text-sm font-semibold tabular-nums text-foreground">
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>
        <ul className="max-h-[250px] space-y-3 overflow-y-auto py-2">
          {data.map((category) => (
            <li className="flex items-center gap-2.5" key={category.id}>
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="min-w-0 flex-1 truncate text-xs text-muted">
                {category.name}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xs font-medium tabular-nums text-foreground">
                  {formatCurrency(category.amount)}
                </span>
                <span className="mt-0.5 block text-[10px] tabular-nums text-muted">
                  {category.percentage.toFixed(1)}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </AnalyticsPanel>
  )
}
