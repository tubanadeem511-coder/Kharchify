import type { LucideIcon } from 'lucide-react'

interface SummaryCardProps {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  accent: 'emerald' | 'blue' | 'violet' | 'amber'
}

const accents = {
  emerald: 'border-emerald/20 bg-emerald/[0.08] text-emerald',
  blue: 'border-sky-400/20 bg-sky-400/[0.08] text-sky-300',
  violet: 'border-violet-400/20 bg-violet-400/[0.08] text-violet-300',
  amber: 'border-amber-400/20 bg-amber-400/[0.08] text-amber-300',
}

export function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: SummaryCardProps) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-surface p-5 transition-colors hover:border-white/[0.14] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${accents[accent]}`}
        >
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-5 truncate text-[clamp(1.35rem,2.4vw,1.8rem)] font-semibold tracking-[-0.045em] tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-1.5 text-xs text-muted">{hint}</p>
    </article>
  )
}
