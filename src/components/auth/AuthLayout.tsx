import { WalletCards } from 'lucide-react'
import type { PropsWithChildren, ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps extends PropsWithChildren {
  eyebrow: string
  title: string
  description: string
  footer: ReactNode
}

export function AuthLayout({
  eyebrow,
  title,
  description,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <main className="app-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10 text-foreground sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,rgba(16,185,129,0.12),transparent_58%)]"
      />
      <div className="relative w-full max-w-[460px]">
        <Link
          aria-label="Kharchify home"
          className="mx-auto mb-8 inline-flex items-center gap-3"
          to="/"
        >
          <span className="flex size-10 items-center justify-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald">
            <WalletCards aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          <span className="text-[15px] font-semibold tracking-[0.04em]">
            kharchify
          </span>
        </Link>

        <section className="rounded-3xl border border-white/[0.09] bg-surface/90 p-6 shadow-[0_28px_90px_rgba(0,0,0,0.36)] backdrop-blur-xl sm:p-9">
          <div className="mb-7">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald">
              {eyebrow}
            </p>
            <h1 className="text-3xl font-medium tracking-[-0.045em] text-foreground">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          </div>
          {children}
          <div className="mt-7 border-t border-white/[0.08] pt-5 text-center text-sm text-muted">
            {footer}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-muted/70">
          Your money deserves a more mindful home.
        </p>
      </div>
    </main>
  )
}
