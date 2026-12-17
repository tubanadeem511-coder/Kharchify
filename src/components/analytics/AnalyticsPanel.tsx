import type { PropsWithChildren, ReactNode } from 'react'

interface AnalyticsPanelProps extends PropsWithChildren {
  title: string
  description: string
  action?: ReactNode
  className?: string
  contentClassName?: string
}

export function AnalyticsPanel({
  title,
  description,
  action,
  className = '',
  contentClassName = '',
  children,
}: AnalyticsPanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-white/[0.08] bg-surface ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-medium tracking-[-0.025em] text-foreground">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
        </div>
        {action}
      </header>
      <div className={`p-4 sm:p-5 ${contentClassName}`}>{children}</div>
    </section>
  )
}
