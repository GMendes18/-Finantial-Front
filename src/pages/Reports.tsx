import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
  Legend,
} from 'recharts'
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
} from 'lucide-react'
import { Card, Select } from '@/components/ui'
import { useReportSummary, useReportByCategory, useMonthlyTrend } from '@/hooks/useReports'
import { formatCurrency, formatMonth, formatPercentage, getCurrentMonthYear } from '@/lib/utils'

// ── CountUp hook ─────────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1000, enabled = true) {
  const [value, setValue] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!enabled) return
    const start = performance.now()
    const from = 0

    const step = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(from + (target - from) * eased)
      if (progress < 1) rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration, enabled])

  return value
}

// ── Skeleton components ───────────────────────────────────────────────────────
function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-[var(--color-bg-tertiary)] animate-pulse ${className}`}
    />
  )
}

function SummaryCardSkeleton() {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-8 w-36" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
        <SkeletonBlock className="w-12 h-12 rounded-xl" />
      </div>
    </Card>
  )
}

function ChartCardSkeleton({ height = 'h-48' }: { height?: string }) {
  return (
    <Card>
      <SkeletonBlock className="h-5 w-48 mb-6" />
      <SkeletonBlock className={height} />
    </Card>
  )
}

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const tooltipStyle = {
  backgroundColor: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-surface-border)',
  borderRadius: '10px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  padding: '10px 14px',
}

const labelStyle = { color: 'var(--color-text-primary)', fontWeight: 600 }

// ── Main component ────────────────────────────────────────────────────────────
export function Reports() {
  const currentDate = getCurrentMonthYear()
  const [month, setMonth] = useState(currentDate.month)
  const [year, setYear] = useState(currentDate.year)

  const { data: summary, isLoading: loadingSummary } = useReportSummary({ month, year })
  const { data: byCategory, isLoading: loadingCategory } = useReportByCategory({ month, year })
  const { data: trend, isLoading: loadingTrend } = useMonthlyTrend(12)

  const monthOptions = [
    { value: '1', label: 'Janeiro' },
    { value: '2', label: 'Fevereiro' },
    { value: '3', label: 'Março' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Maio' },
    { value: '6', label: 'Junho' },
    { value: '7', label: 'Julho' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Setembro' },
    { value: '10', label: 'Outubro' },
    { value: '11', label: 'Novembro' },
    { value: '12', label: 'Dezembro' },
  ]

  const yearOptions = Array.from({ length: 5 }, (_, i) => ({
    value: String(currentDate.year - i),
    label: String(currentDate.year - i),
  }))

  const comparisonData = trend?.map((item) => ({
    name: formatMonth(item.month),
    receitas: item.income,
    despesas: item.expense,
    saldo: item.balance,
  })) || []

  const incomeData = byCategory?.income.map((item) => ({
    name: item.category.name,
    value: item.total,
    color: item.category.color,
    percentage: item.percentage,
  })) || []

  const expenseData = byCategory?.expense.map((item) => ({
    name: item.category.name,
    value: item.total,
    color: item.category.color,
    percentage: item.percentage,
  })) || []

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-[var(--color-text-primary)]">
            Relatórios
          </h1>
          <p className="text-[var(--color-text-secondary)]">
            Análise detalhada das suas finanças
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-[var(--color-text-muted)]" />
          <Select
            options={monthOptions}
            value={String(month)}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="w-36"
          />
          <Select
            options={yearOptions}
            value={String(year)}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-24"
          />
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingSummary ? (
          <>
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
          </>
        ) : (
          <>
            <SummaryCard
              title="Total de Receitas"
              value={summary?.income.total || 0}
              subtitle={`${summary?.income.count || 0} transações`}
              icon={TrendingUp}
              iconColor="var(--color-income)"
              delay={0}
            />
            <SummaryCard
              title="Total de Despesas"
              value={summary?.expense.total || 0}
              subtitle={`${summary?.expense.count || 0} transações`}
              icon={TrendingDown}
              iconColor="var(--color-expense)"
              delay={0.08}
            />
            <SummaryCard
              title="Saldo do Período"
              value={summary?.balance || 0}
              subtitle={summary?.balance && summary.balance >= 0 ? 'Positivo' : 'Negativo'}
              icon={Target}
              iconColor={summary?.balance && summary.balance >= 0 ? 'var(--color-income)' : 'var(--color-expense)'}
              delay={0.16}
            />
            <SummaryCard
              title="Taxa de Economia"
              value={summary?.savingsRate || 0}
              isPercentage
              subtitle="Do total de receitas"
              icon={PiggyBank}
              iconColor="var(--color-accent)"
              delay={0.24}
            />
          </>
        )}
      </div>

      {/* Pie Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loadingCategory ? (
          <>
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </>
        ) : (
          <>
            <AnimatedCard delay={0.3}>
              <Card>
                <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-[var(--color-text-primary)] mb-6">
                  Receitas por Categoria
                </h3>
                {incomeData.length > 0 ? (
                  <div className="space-y-4">
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            {incomeData.map((entry, i) => (
                              <radialGradient key={i} id={`pie-income-${i}`} cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                                <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                              </radialGradient>
                            ))}
                          </defs>
                          <Pie
                            data={incomeData}
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={76}
                            paddingAngle={3}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={900}
                          >
                            {incomeData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={`url(#pie-income-${index})`} stroke="none" />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={tooltipStyle}
                            labelStyle={labelStyle}
                            formatter={(value) => [formatCurrency(value as number), '']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <CategoryList items={incomeData} />
                  </div>
                ) : (
                  <EmptyChart label="Nenhuma receita registrada" />
                )}
              </Card>
            </AnimatedCard>

            <AnimatedCard delay={0.38}>
              <Card>
                <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-[var(--color-text-primary)] mb-6">
                  Despesas por Categoria
                </h3>
                {expenseData.length > 0 ? (
                  <div className="space-y-4">
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            {expenseData.map((entry, i) => (
                              <radialGradient key={i} id={`pie-expense-${i}`} cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                                <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                              </radialGradient>
                            ))}
                          </defs>
                          <Pie
                            data={expenseData}
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={76}
                            paddingAngle={3}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={900}
                          >
                            {expenseData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={`url(#pie-expense-${index})`} stroke="none" />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={tooltipStyle}
                            labelStyle={labelStyle}
                            formatter={(value) => [formatCurrency(value as number), '']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <CategoryList items={expenseData} />
                  </div>
                ) : (
                  <EmptyChart label="Nenhuma despesa registrada" />
                )}
              </Card>
            </AnimatedCard>
          </>
        )}
      </div>

      {/* Monthly Comparison Bar Chart */}
      {loadingTrend ? (
        <ChartCardSkeleton height="h-80" />
      ) : (
        <AnimatedCard delay={0.44}>
          <Card>
            <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-[var(--color-text-primary)] mb-6">
              Comparativo Mensal (Últimos 12 meses)
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} barGap={6} barCategoryGap="30%">
                  <defs>
                    <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-income)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--color-income-dark)" stopOpacity={0.7} />
                    </linearGradient>
                    <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-expense)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--color-expense-dark)" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-surface-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={labelStyle}
                    formatter={(value) => [formatCurrency(value as number), '']}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Legend
                    wrapperStyle={{ color: 'var(--color-text-secondary)', fontSize: 12 }}
                    formatter={(value) => value === 'receitas' ? 'Receitas' : 'Despesas'}
                  />
                  <Bar dataKey="receitas" fill="url(#gradIncome)" radius={[6, 6, 0, 0]} name="receitas" animationDuration={900} />
                  <Bar dataKey="despesas" fill="url(#gradExpense)" radius={[6, 6, 0, 0]} name="despesas" animationDuration={900} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </AnimatedCard>
      )}

      {/* Balance Trend Area Chart */}
      {loadingTrend ? (
        <ChartCardSkeleton height="h-64" />
      ) : (
        <AnimatedCard delay={0.5}>
          <Card>
            <h3 className="text-lg font-semibold font-[family-name:var(--font-display)] text-[var(--color-text-primary)] mb-6">
              Evolução do Saldo
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={comparisonData}>
                  <defs>
                    <linearGradient id="areaBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-surface-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={labelStyle}
                    formatter={(value) => [formatCurrency(value as number), 'Saldo']}
                  />
                  <Area
                    type="monotone"
                    dataKey="saldo"
                    stroke="var(--color-accent)"
                    strokeWidth={2.5}
                    fill="url(#areaBalance)"
                    dot={{ fill: 'var(--color-accent)', strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6, fill: 'var(--color-accent)', strokeWidth: 2, stroke: 'var(--color-bg-secondary)' }}
                    name="Saldo"
                    animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </AnimatedCard>
      )}
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────
function AnimatedCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center h-48 text-[var(--color-text-muted)] text-sm">
      {label}
    </div>
  )
}

function CategoryList({ items }: { items: { name: string; color: string | null; value: number; percentage: number }[] }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.name} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color ?? '#6366f1' }} />
            <span className="text-sm text-[var(--color-text-secondary)]">{item.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[var(--color-text-primary)] tabular-nums">
              {formatCurrency(item.value)}
            </span>
            <span className="text-xs text-[var(--color-text-muted)] tabular-nums w-12 text-right">
              {formatPercentage(item.percentage)}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

interface SummaryCardProps {
  title: string
  value: number
  subtitle: string
  icon: React.ElementType
  iconColor: string
  delay?: number
  isPercentage?: boolean
}

function SummaryCard({ title, value, subtitle, icon: Icon, iconColor, delay = 0, isPercentage = false }: SummaryCardProps) {
  const animated = useCountUp(value, 900, true)

  return (
    <AnimatedCard delay={delay}>
      <Card className="relative overflow-hidden">
        {/* subtle glow strip */}
        <div
          className="absolute top-0 left-0 right-0 h-0.5 rounded-full opacity-60"
          style={{ background: `linear-gradient(90deg, transparent, ${iconColor}, transparent)` }}
        />
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--color-text-muted)] mb-1">{title}</p>
            <p className="text-2xl font-bold font-[family-name:var(--font-display)] text-[var(--color-text-primary)] tabular-nums">
              {isPercentage ? formatPercentage(animated) : formatCurrency(animated)}
            </p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">{subtitle}</p>
          </div>
          <div className="p-3 rounded-xl" style={{ backgroundColor: `${iconColor}20` }}>
            <Icon className="w-6 h-6" style={{ color: iconColor }} />
          </div>
        </div>
      </Card>
    </AnimatedCard>
  )
}
