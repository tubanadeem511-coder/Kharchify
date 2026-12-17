import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormFeedback } from '../../components/auth/FormFeedback'
import { FormField } from '../../components/auth/FormField'
import { SubmitButton } from '../../components/auth/SubmitButton'
import {
  getFriendlyAuthError,
  requestPasswordReset,
} from '../../services/auth'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSent(false)

    if (!isValidEmail(email.trim())) {
      setError('Enter a valid email address.')
      return
    }

    setBusy(true)
    try {
      await requestPasswordReset(email.trim())
      setSent(true)
    } catch (authError) {
      setError(
        getFriendlyAuthError(
          authError,
          'We could not send a reset link right now. Please try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      description="We’ll send a secure link to help you choose a new password."
      eyebrow="Account recovery"
      footer={
        <Link
          className="inline-flex items-center gap-2 font-medium text-emerald hover:text-emerald/80"
          to="/login"
        >
          <ArrowLeft aria-hidden="true" size={15} /> Back to sign in
        </Link>
      }
      title="Reset your password"
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        {error && <FormFeedback kind="error" message={error} />}
        {sent && (
          <FormFeedback
            kind="success"
            message="If an account exists for this address, a password reset link is on its way."
          />
        )}
        <FormField
          autoComplete="email"
          icon={Mail}
          id="recovery-email"
          label="Email address"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <SubmitButton loading={busy}>
          Send reset link <ArrowRight aria-hidden="true" size={16} />
        </SubmitButton>
      </form>
    </AuthLayout>
  )
}
