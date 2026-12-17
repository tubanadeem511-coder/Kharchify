import { LoaderCircle, Trash2 } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  title: string
  description: string
  confirmLabel: string
  busy?: boolean
  error?: string
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busy = false,
  error,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal onClose={onCancel} title={title}>
      <p className="text-sm leading-6 text-muted">{description}</p>
      {error && (
        <p
          aria-live="assertive"
          className="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-sm text-rose-200"
          role="alert"
        >
          {error}
        </p>
      )}
      <div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          className="h-11 rounded-xl border border-white/10 px-4 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.05]"
          disabled={busy}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={busy}
          onClick={onConfirm}
          type="button"
        >
          {busy ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
          ) : (
            <Trash2 aria-hidden="true" size={16} />
          )}
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
