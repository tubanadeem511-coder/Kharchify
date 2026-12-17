import { ArrowRight, Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormFeedback } from '../../components/auth/FormFeedback'
import { FormField } from '../../components/auth/FormField'
import { PasswordField } from '../../components/auth/PasswordField'
import { SubmitButton } from '../../components/auth/SubmitButton'
import { useAuth } from '../../contexts/useAuth'
import {
  getFriendlyAuthError,
  signUp,
} from '../../services/auth'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isValidPassword(password: string): boolean {
  return password.length >= 8 && /\d/.test(password)
}

export function SignupPage() {
  const { user, loading: sessionLoading, configurationError } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (user) {
    return <Navigate replace to="/app" />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (fullName.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).')
      return
    }
    if (!isValidEmail(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (!isValidPassword(password)) {
      setError('Use at least 8 characters and include at least one number.')
      return
    }
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const result = await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      })

      if (result.requiresEmailConfirmation) {
        setSuccess(
          'Your account has been created. Check your inbox for a confirmation link to finish signing up.',
        )
      } else {
        navigate('/app', { replace: true })
      }
    } catch (authError) {
      setError(
        getFriendlyAuthError(
          authError,
          'We could not create your account. Please try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      description="Create your private space for more mindful money habits."
      eyebrow="A better way to begin"
      footer={
        <>
          Already have an account?{' '}
          <Link className="font-medium text-emerald hover:text-emerald/80" to="/login">
            Sign in
          </Link>
        </>
      }
      title="Create your account"
    >
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {configurationError && (
          <FormFeedback kind="info" message={configurationError} />
        )}
        {error && <FormFeedback kind="error" message={error} />}
        {success && <FormFeedback kind="success" message={success} />}

        <FormField
          autoComplete="name"
          icon={UserRound}
          id="signup-name"
          label="Full name"
          maxLength={120}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Your name"
          required
          type="text"
          value={fullName}
        />
        <FormField
          autoComplete="email"
          icon={Mail}
          id="signup-email"
          label="Email address"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <PasswordField
          autoComplete="new-password"
          id="signup-password"
          label="Password"
          onChange={setPassword}
          value={password}
        />
        <p className="-mt-2 text-xs text-muted">
          Use at least 8 characters and one number.
        </p>
        <PasswordField
          autoComplete="new-password"
          id="signup-confirm-password"
          label="Confirm password"
          onChange={setConfirmPassword}
          value={confirmPassword}
        />
        <SubmitButton disabled={sessionLoading} loading={busy}>
          Create account <ArrowRight aria-hidden="true" size={16} />
        </SubmitButton>
      </form>
    </AuthLayout>
  )
}
