import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { getApiError } from '../api/axiosClient'
import {
  cancelRequest,
  decideRequest,
  discardDraft,
  getRequest,
  submitRequest,
} from '../api/requestApi'
import { useAuth } from '../context/useAuth'
const formatDate = (value) => (value ? new Date(value).toLocaleString() : '')
function RequestDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState(location.state?.message || '')
  const [remarks, setRemarks] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const load = async () => {
      try {
        const result = await getRequest(id)
        setRequest(result.data)
      } catch (error) {
        setErrorMessage(getApiError(error).message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])
  const runAction = async (action, redirect) => {
    setBusy(true)
    setErrorMessage('')
    setNotice('')
    try {
      const result = await action()
      if (redirect) {
        navigate('/requests', { state: { message: result.message } })
        return
      }
      const fresh = await getRequest(id)
      setRequest(fresh.data)
      setNotice(result.message)
    } catch (error) {
      setErrorMessage(getApiError(error).message)
    } finally {
      setBusy(false)
    }
  }
  if (loading) return <p>Loading...</p>
  if (!request) {
    return (
      <main>
        <p role="alert">{errorMessage}</p>
        <p>
          <Link to="/requests">Back to requests</Link>
        </p>
      </main>
    )
  }
  return (
    <main>
      <p>
        <Link to="/requests">Back to requests</Link>
      </p>
      <h1>Request details</h1>
      {notice && <p role="status">{notice}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <p>
        Status: <strong>{request.status}</strong>
      </p>
      <p>Loan type: {request.loanType}</p>
      <p>Amount: {Number(request.amount).toLocaleString('en-IN')}</p>
      <p>Tenure: {request.tenureMonths} months</p>
      <p>Purpose: {request.purpose}</p>
      {isAdmin && request.user && (
        <p>
          Applicant: {request.user.name} ({request.user.email})
        </p>
      )}
      {request.submittedAt && <p>Submitted at: {formatDate(request.submittedAt)}</p>}
      {request.reviewedBy && <p>Reviewed by: {request.reviewedBy.name}</p>}
      {request.reviewedAt && <p>Reviewed at: {formatDate(request.reviewedAt)}</p>}
      {request.remarks && <p>Remarks: {request.remarks}</p>}
      {!isAdmin && request.status === 'DRAFT' && (
        <p>
          <button type="button" disabled={busy} onClick={() => navigate(`/requests/${id}/edit`)}>
            Edit
          </button>{' '}
          <button type="button" disabled={busy} onClick={() => runAction(() => submitRequest(id))}>
            Submit
          </button>{' '}
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => discardDraft(id), true)}
          >
            Discard
          </button>
        </p>
      )}
      {!isAdmin && request.status === 'PENDING' && (
        <p>
          <button type="button" disabled={busy} onClick={() => runAction(() => cancelRequest(id))}>
            Cancel request
          </button>
        </p>
      )}
      {isAdmin && request.status === 'PENDING' && (
        <div>
          <p>
            <label htmlFor="remarks">Remarks</label>
            <br />
            <textarea
              id="remarks"
              rows="3"
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
            />
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => decideRequest(id, { status: 'APPROVED', remarks }))}
          >
            Approve
          </button>{' '}
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => decideRequest(id, { status: 'REJECTED', remarks }))}
          >
            Reject
          </button>
        </div>
      )}
    </main>
  )
}
export default RequestDetailPage