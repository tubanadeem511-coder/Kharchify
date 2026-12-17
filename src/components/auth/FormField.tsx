import type { InputHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon: LucideIcon
  error?: string
  trailing?: ReactNode
}

export function FormField({
  label,
  icon: Icon,
  error,
  trailing,
  className = '',
  id,
  ...inputProps
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground/90" htmlFor={id}>
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-3 rounded-xl border bg-background/80 px-3.5 transition-colors focus-within:border-emerald/60 ${
          error ? 'border-rose-400/50' : 'border-white/10'
        }`}
      >
        <Icon aria-hidden="true" className="shrink-0 text-muted" size={17} />
        <input
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted/55 ${className}`}
          id={id}
          {...inputProps}
        />
        {trailing}
      </div>
      {error && (
        <p className="text-xs text-rose-300" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
