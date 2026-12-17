import { ArrowRight, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormFeedback } from '../../components/auth/FormFeedback'
import { FormField } from '../../components/auth/FormField'
import { PasswordField } from '../../components/auth/PasswordField'
import { SubmitButton } from '../../components/auth/SubmitButton'
import { useAuth } from '../../contexts/useAuth'
import { getFriendlyAuthError, signIn } from '../../services/auth'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function LoginPage() {
  const { user, loading: sessionLoading, configurationError } = useAuth()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [feedback, setFeedback] = useState('')

  if (user) {
    return <Navigate replace to="/app" />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFeedback('')

    if (!isValidEmail(email.trim())) {
      setEmailError('Enter a valid email address.')
      return
    }

    setEmailError('')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
    } catch (authError) {
      setError(
        getFriendlyAuthError(
          authError,
          'We could not sign you in. Please check your details and try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  const verificationSent = searchParams.get('verification') === 'sent'

  return (
    <AuthLayout
      description="Sign in to pick up where you left off."
      eyebrow="Welcome back"
      footer={
        <>
          New to Kharchify?{' '}
          <Link className="font-medium text-emerald hover:text-emerald/80" to="/signup">
            Create an account
          </Link>
        </>
      }
      title="Sign in"
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        {configurationError && (
          <FormFeedback kind="info" message={configurationError} />
        )}
        {verificationSent && (
          <FormFeedback
            kind="success"
            message="Your account is ready. Check your inbox and confirm your email before signing in."
          />
        )}
        {feedback && <FormFeedback kind="success" message={feedback} />}
        {error && <FormFeedback kind="error" message={error} />}

        <FormField
          autoComplete="email"
          error={emailError}
          icon={Mail}
          id="login-email"
          label="Email address"
          onChange={(event) => {
            setEmail(event.target.value)
            setEmailError('')
          }}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <div className="space-y-2">
          <PasswordField
            autoComplete="current-password"
            id="login-password"
            label="Password"
            onChange={setPassword}
            value={password}
          />
          <div className="text-right">
            <Link
              className="text-xs font-medium text-emerald hover:text-emerald/80"
              to="/forgot-password"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <SubmitButton disabled={sessionLoading} loading={busy}>
          Sign in <ArrowRight aria-hidden="true" size={16} />
        </SubmitButton>
        <p className="text-center text-xs text-muted">
          Your session stays securely signed in on this device.
        </p>
      </form>
    </AuthLayout>
  )
}
