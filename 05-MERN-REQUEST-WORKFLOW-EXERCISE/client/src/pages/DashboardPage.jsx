import { useState } from 'react'
import { Link } from 'react-router'
import { getApiError } from '../api/axiosClient'
import { useAuth } from '../context/useAuth'

function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const [errorMessage, setErrorMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleReload = async () => {
    setErrorMessage('')
    setBusy(true)

    try {
      await reloadProfile()
    } catch (error) {
      setErrorMessage(getApiError(error).message)
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    setBusy(true)
    await logout()
  }

  return (
    <main>
      <h1>
        {user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}
      </h1>

      {errorMessage && <p role="alert">{errorMessage}</p>}

      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Age: {user.age}</p>
      <p>Role: {user.role}</p>

      <p>
        <Link to="/requests">
          {user.role === 'ADMIN' ? 'Review loan requests' : 'My loan requests'}
        </Link>
      </p>

      <button type="button" onClick={handleReload} disabled={busy}>
        Reload profile
      </button>{' '}

      <button type="button" onClick={handleLogout} disabled={busy}>
        Logout
      </button>
    </main>
  )
}
export default DashboardPage