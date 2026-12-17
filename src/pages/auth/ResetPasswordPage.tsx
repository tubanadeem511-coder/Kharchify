import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormFeedback } from '../../components/auth/FormFeedback'
import { PasswordField } from '../../components/auth/PasswordField'
import { SubmitButton } from '../../components/auth/SubmitButton'
import { LoadingScreen } from '../../components/ui/LoadingScreen'
import { useAuth } from '../../contexts/useAuth'
import {
  getFriendlyAuthError,
  updatePassword,
} from '../../services/auth'

function isValidPassword(password: string): boolean {
  return password.length >= 8 && /\d/.test(password)
}

export function ResetPasswordPage() {
  const { user, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [updated, setUpdated] = useState(false)

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return (
      <AuthLayout
        description="Password reset links are valid for a limited time. Request a new one to continue."
        eyebrow="Account recovery"
        footer={
          <Link
            className="font-medium text-emerald hover:text-emerald/80"
            to="/forgot-password"
          >
            Request a new reset link
          </Link>
        }
        title="Open your reset link"
      >
        <FormFeedback
          kind="info"
          message="Open the password reset link from your email on this device to choose a new password."
        />
      </AuthLayout>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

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
      await updatePassword(password)
      setUpdated(true)
    } catch (authError) {
      setError(
        getFriendlyAuthError(
          authError,
          'We could not update your password. Request a fresh reset link and try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  if (updated) {
    return (
      <AuthLayout
        description="Your new password is ready to use."
        eyebrow="Password updated"
        footer={
          <Link className="font-medium text-emerald hover:text-emerald/80" to="/app">
            Continue to Kharchify
          </Link>
        }
        title="You’re all set"
      >
        <FormFeedback kind="success" message="Your password was updated." />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      description="Choose a new password for your Kharchify account."
      eyebrow="Secure your account"
      footer={
        <span className="text-xs">
          At least 8 characters, including one number.
        </span>
      }
      title="Choose a new password"
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        {error && <FormFeedback kind="error" message={error} />}
        <PasswordField
          autoComplete="new-password"
          id="reset-password"
          label="New password"
          onChange={setPassword}
          value={password}
        />
        <PasswordField
          autoComplete="new-password"
          id="reset-confirm-password"
          label="Confirm new password"
          onChange={setConfirmPassword}
          value={confirmPassword}
        />
        <SubmitButton loading={busy}>
          Update password <ArrowRight aria-hidden="true" size={16} />
        </SubmitButton>
      </form>
    </AuthLayout>
  )
}

export function AuthCallbackPage() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (user) {
    return <Navigate replace to="/app" />
  }

  return (
    <AuthLayout
      description="Your email confirmation link may have expired or already been used."
      eyebrow="Email confirmation"
      footer={
        <Link className="font-medium text-emerald hover:text-emerald/80" to="/login">
          Return to sign in
        </Link>
      }
      title="We couldn’t confirm this link"
    >
      <FormFeedback
        kind="info"
        message="If you still need to confirm your account, request a new link from the latest Kharchify email."
      />
    </AuthLayout>
  )
}
