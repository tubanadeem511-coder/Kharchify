import { LoaderCircle } from 'lucide-react'
import type { PropsWithChildren } from 'react'

interface SubmitButtonProps extends PropsWithChildren {
  loading: boolean
  disabled?: boolean
}

export function SubmitButton({
  loading,
  disabled = false,
  children,
}: SubmitButtonProps) {
  return (
    <button
      className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 text-sm font-semibold text-[#04120c] transition-colors hover:bg-emerald/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald disabled:cursor-not-allowed disabled:opacity-55"
      disabled={loading || disabled}
      type="submit"
    >
      {loading && (
        <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
      )}
      {children}
    </button>
  )
}
