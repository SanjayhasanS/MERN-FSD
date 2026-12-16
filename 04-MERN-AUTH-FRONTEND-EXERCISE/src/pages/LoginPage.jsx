
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { getApiError } from '../api/axiosClient'
import { useAuth } from '../context/useAuth'
import { validateEmail } from '../utils/validators'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const { login, notice } = useAuth()
  const location = useLocation()
  const message = notice || location.state?.message

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    const errors = {
      email: validateEmail(email),
      password: password ? undefined : 'Password is required',
    }

    setFieldErrors(errors)

    if (Object.values(errors).some(Boolean)) return

    setBusy(true)

    try {
      await login({ email, password })
    } catch (error) {
      setErrorMessage(getApiError(error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>Log in</h1>

      {message && !errorMessage && <p role="status">{message}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <p>
          <label>
            Email
            <br />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          {fieldErrors.email && (
            <span role="alert"> {fieldErrors.email}</span>
          )}
        </p>

        <p>
          <label>
            Password
            <br />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {fieldErrors.password && (
            <span role="alert"> {fieldErrors.password}</span>
          )}
        </p>

        <button type="submit" disabled={busy}>
          {busy ? 'Please wait...' : 'Log in'}
        </button>
      </form>

      <p>
        <Link to="/register">Register</Link>
      </p>
    </main>
  )
}

export default LoginPage
