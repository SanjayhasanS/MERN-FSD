import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getApiError } from '../api/axiosClient'
import { getAllRequests, getMyRequests } from '../api/requestApi'
import { useAuth } from '../context/useAuth'
function RequestsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const notice = location.state?.message || ''
  useEffect(() => {
    const load = async () => {
      try {
        const result = isAdmin ? await getAllRequests() : await getMyRequests()
        setRequests(result.data)
      } catch (error) {
        setErrorMessage(getApiError(error).message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isAdmin])
  return (
    <main>
      <p>
        <Link to="/dashboard">Back to dashboard</Link>
      </p>
      <h1>{isAdmin ? 'All requests' : 'My requests'}</h1>
      {notice && <p role="status">{notice}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {!isAdmin && (
        <p>
          <button type="button" onClick={() => navigate('/requests/new')}>
            New request
          </button>
        </p>
      )}
      {loading && <p>Loading...</p>}
      {!loading && !errorMessage && requests.length === 0 && <p>No requests yet.</p>}
      {requests.length > 0 && (
        <table border="1" cellPadding="6">
          <thead>
            <tr>
              <th>Loan type</th>
              <th>Amount</th>
              <th>Tenure</th>
              <th>Status</th>
              {isAdmin && <th>Applicant</th>}
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((item) => (
              <tr key={item._id}>
                <td>{item.loanType}</td>
                <td>{Number(item.amount).toLocaleString('en-IN')}</td>
                <td>{item.tenureMonths} months</td>
                <td>{item.status}</td>
                {isAdmin && <td>{item.user?.name}</td>}
                <td>
                  <Link to={`/requests/${item._id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
export default RequestsPage