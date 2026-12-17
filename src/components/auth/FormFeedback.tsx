import { CircleAlert, CircleCheck } from 'lucide-react'

interface FormFeedbackProps {
  message: string
  kind: 'error' | 'success' | 'info'
}

export function FormFeedback({ message, kind }: FormFeedbackProps) {
  const isError = kind === 'error'
  const isSuccess = kind === 'success'
  const Icon = isError ? CircleAlert : CircleCheck

  return (
    <div
      aria-live={isError ? 'assertive' : 'polite'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-5 ${
        isError
          ? 'border-rose-400/20 bg-rose-400/[0.07] text-rose-200'
          : isSuccess
            ? 'border-emerald/20 bg-emerald/[0.07] text-emerald-100'
            : 'border-white/10 bg-white/[0.03] text-muted'
      }`}
      role={isError ? 'alert' : 'status'}
    >
      <Icon aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
      <span>{message}</span>
    </div>
  )
}
