import { Navigate, Outlet } from 'react-router-dom'
import { LoadingScreen } from '../ui/LoadingScreen'
import { useAuth } from '../../contexts/useAuth'

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  return user ? <Outlet /> : <Navigate replace to="/login" />
}
