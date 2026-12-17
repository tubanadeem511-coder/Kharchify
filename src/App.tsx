import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { NetworkStatusNotice } from './components/ui/NetworkStatusNotice'
import { useAuth } from './contexts/useAuth'

const AppHomePage = lazy(() =>
  import('./pages/AppHomePage').then((module) => ({
    default: module.AppHomePage,
  })),
)
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((module) => ({
    default: module.ReportsPage,
  })),
)
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((module) => ({
    default: module.ForgotPasswordPage,
  })),
)
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((module) => ({
    default: module.ResetPasswordPage,
  })),
)
const AuthCallbackPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((module) => ({
    default: module.AuthCallbackPage,
  })),
)
const SignupPage = lazy(() =>
  import('./pages/auth/SignupPage').then((module) => ({
    default: module.SignupPage,
  })),
)

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-emerald">
        <span className="size-6 animate-spin rounded-full border-2 border-emerald/25 border-t-emerald" />
      </main>
    )
  }
  return <Navigate replace to={user ? '/app' : '/login'} />
}

export default function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <NetworkStatusNotice />
      <Routes>
        <Route element={<HomeRedirect />} path="/" />
        <Route element={<LoginPage />} path="/login" />
        <Route element={<SignupPage />} path="/signup" />
        <Route element={<ForgotPasswordPage />} path="/forgot-password" />
        <Route element={<ResetPasswordPage />} path="/reset-password" />
        <Route element={<AuthCallbackPage />} path="/auth/callback" />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppHomePage />} path="/app" />
          <Route element={<ReportsPage />} path="/reports" />
        </Route>
        <Route element={<HomeRedirect />} path="*" />
      </Routes>
    </Suspense>
  )
}
