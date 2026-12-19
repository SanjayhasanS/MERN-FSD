import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getMe } from '../api/authApi'
import { getApiError } from '../api/axiosClient'
import * as requestApi from '../api/requestApi'

const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']
const EMPTY_FORM = { loanType: 'HOME', amount: '', tenureMonths: '', purpose: '' }

const badgeColors = {
  DRAFT: '#6b7280',
  PENDING: '#d97706',
  APPROVED: '#16a34a',
  REJECTED: '#dc2626',
  CANCELLED: '#475569',
}

function RequestsPage() {
  const [role, setRole] = useState(null)
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [remarks, setRemarks] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (currentRole) => {
    const result =
      currentRole === 'ADMIN'
        ? await requestApi.getAllRequests()
        : await requestApi.getMyRequests()
    setRequests(result.data)
  }, [])

  useEffect(() => {
    const init = async () => {
      try {
        const me = await getMe()
        setRole(me.data.role)
        await load(me.data.role)
      } catch (err) {
        setError(getApiError(err).message)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [load])

  const run = async (action) => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await action()
      setMessage(result.message)
      await load(role)
      return true
    } catch (err) {
      const apiError = getApiError(err)
      setError(
        apiError.errors.length
          ? `${apiError.message}: ${apiError.errors.join(', ')}`
          : apiError.message,
      )
      return false
    } finally {
      setBusy(false)
    }
  }

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = {
      loanType: form.loanType,
      amount: Number(form.amount),
      tenureMonths: Number(form.tenureMonths),
      purpose: form.purpose,
    }
    const ok = await run(() =>
      editingId
        ? requestApi.updateDraft(editingId, payload)
        : requestApi.createDraft(payload),
    )
    if (ok) {
      setForm(EMPTY_FORM)
      setEditingId(null)
    }
  }

  const startEdit = (item) => {
    setEditingId(item._id)
    setForm({
      loanType: item.loanType,
      amount: item.amount,
      tenureMonths: item.tenureMonths,
      purpose: item.purpose,
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  if (loading) return <p>Loading...</p>

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <p>
        <Link to="/dashboard">Back to dashboard</Link>
      </p>
      <h1>{role === 'ADMIN' ? 'All loan requests' : 'My loan requests'}</h1>

      {message && <p style={{ color: '#16a34a' }}>{message}</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {role === 'USER' && (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
          <h2>{editingId ? 'Edit draft' : 'New draft'}</h2>
          <select name="loanType" value={form.loanType} onChange={handleChange}>
            {LOAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <input
            name="amount"
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={handleChange}
          />
          <input
            name="tenureMonths"
            type="number"
            placeholder="Tenure in months"
            value={form.tenureMonths}
            onChange={handleChange}
          />
          <textarea
            name="purpose"
            placeholder="Purpose"
            value={form.purpose}
            onChange={handleChange}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={busy}>
              {editingId ? 'Save draft' : 'Create draft'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} disabled={busy}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      )}

      {requests.length === 0 && <p>No requests yet.</p>}

      {requests.map((item) => (
        <div
          key={item._id}
          style={{ border: '1px solid #ccc', borderRadius: 8, padding: 12, marginBottom: 12 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>
              {item.loanType} - {Number(item.amount).toLocaleString('en-IN')}
            </strong>
            <span
              style={{
                background: badgeColors[item.status],
                color: '#fff',
                padding: '2px 10px',
                borderRadius: 12,
              }}
            >
              {item.status}
            </span>
          </div>
          <p>
            {item.tenureMonths} months - {item.purpose}
          </p>
          {role === 'ADMIN' && item.user && (
            <p>
              Applicant: {item.user.name} ({item.user.email})
            </p>
          )}
          {item.remarks && <p>Remarks: {item.remarks}</p>}

          {role === 'USER' && item.status === 'DRAFT' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button disabled={busy} onClick={() => startEdit(item)}>
                Edit
              </button>
              <button disabled={busy} onClick={() => run(() => requestApi.submitRequest(item._id))}>
                Submit
              </button>
              <button disabled={busy} onClick={() => run(() => requestApi.discardDraft(item._id))}>
                Discard
              </button>
            </div>
          )}

          {role === 'USER' && item.status === 'PENDING' && (
            <button disabled={busy} onClick={() => run(() => requestApi.cancelRequest(item._id))}>
              Cancel request
            </button>
          )}

          {role === 'ADMIN' && item.status === 'PENDING' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <input
                placeholder="Remarks (required to reject)"
                value={remarks[item._id] || ''}
                onChange={(event) => setRemarks({ ...remarks, [item._id]: event.target.value })}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      requestApi.decideRequest(item._id, {
                        status: 'APPROVED',
                        remarks: remarks[item._id] || '',
                      }),
                    )
                  }
                >
                  Approve
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      requestApi.decideRequest(item._id, {
                        status: 'REJECTED',
                        remarks: remarks[item._id] || '',
                      }),
                    )
                  }
                >
                  Reject
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default RequestsPage