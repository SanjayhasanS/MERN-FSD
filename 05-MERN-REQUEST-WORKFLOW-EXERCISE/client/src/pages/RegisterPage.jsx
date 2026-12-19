
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { registerUser } from '../api/authApi'
import { getApiError } from '../api/axiosClient'
import {
  validateAge,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'age', label: 'Age', type: 'number' },
]

function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [busy, setBusy] = useState(false)

  const navigate = useNavigate()

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setApiError(null)

    const errors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      age: validateAge(form.age),
    }

    setFieldErrors(errors)

    if (Object.values(errors).some(Boolean)) return

    setBusy(true)

    try {
      await registerUser({
        ...form,
        age: Number(form.age),
      })

      navigate('/login', {
        state: {
          message: 'Registration successful. Please log in.',
        },
      })
    } catch (error) {
      setApiError(getApiError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>Register</h1>

      {apiError && (
        <div role="alert">
          <p>{apiError.message}</p>

          <ul>
            {apiError.errors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {FIELDS.map((field) => (
          <p key={field.name}>
            <label>
              {field.label}
              <br />

              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
              />
            </label>

            {fieldErrors[field.name] && (
              <span role="alert">
                {' '}{fieldErrors[field.name]}
              </span>
            )}
          </p>
        ))}

        <button type="submit" disabled={busy}>
          {busy ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        <Link to="/login">Log in</Link>
      </p>
    </main>
  )
}

export default RegisterPage
