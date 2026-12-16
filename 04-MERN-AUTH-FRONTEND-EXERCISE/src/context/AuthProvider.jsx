
import { useEffect, useState } from 'react'
import AuthContext from './AuthContext'
import { getApiError, setUnauthorizedHandler } from '../api/axiosClient'
import { getMe, loginUser, logoutUser } from '../api/authApi'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const [notice, setNotice] = useState('')

  const saveUser = (nextUser) => {
    setUser(nextUser)
    setStatus('authenticated')
  }

  const clearUser = () => {
    setUser(null)
    setStatus('guest')
  }

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearUser()
      setNotice('Session expired. Please log in again.')
    })

    getMe({ skipAuthHandler: true })
      .then((body) => saveUser(body.data))
      .catch((error) => {
        clearUser()
        const apiError = getApiError(error)
        if (apiError.status !== 401) setNotice(apiError.message)
      })
  }, [])

  const login = async (credentials) => {
    setNotice('')
    const body = await loginUser(credentials)
    saveUser(body.data)
  }

  const logout = async () => {
    setNotice('')
    await logoutUser().catch(() => {})
    clearUser()
  }

  const reloadProfile = async () => {
    const body = await getMe()
    saveUser(body.data)
  }

  return (
    <AuthContext.Provider
      value={{ user, status, notice, login, logout, reloadProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}
