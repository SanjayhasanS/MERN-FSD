import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/useAuth'

function PublicOnlyRoute() {
  const { status } = useAuth()

  if (status === 'loading') return <p>Checking session...</p>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default PublicOnlyRoute
