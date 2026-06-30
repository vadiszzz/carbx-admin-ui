import { LoaderCircle } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAdminAuth } from './useAdminAuth'

export const ProtectedRoute = () => {
  const { status } = useAdminAuth()

  if (status === 'checking') {
    return (
      <div className="session-check">
        <LoaderCircle className="spin" size={22} />
        <span>Checking session…</span>
      </div>
    )
  }

  if (status === 'unauthenticated') return <Navigate to="/login" replace />
  return <Outlet />
}
