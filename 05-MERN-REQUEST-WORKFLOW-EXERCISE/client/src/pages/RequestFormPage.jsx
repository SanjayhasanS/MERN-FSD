import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getApiError } from '../api/axiosClient'
import { createDraft, getRequest, updateDraft } from '../api/requestApi'
const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']
const EMPTY_FORM = { loanType: 'HOME', amount: '', tenureMonths: '', purpose: '' }
const validate = (form) => {
  const problems = []
  const amount = Number(form.amount)
  const tenure = Number(form.tenureMonths)
  const purpose = form.purpose.trim()
  if (!form.loanType) problems.push('Loan type is required')
  if (form.amount === '' || Number.isNaN(amount) || amount < 10000 || amount > 10000000) {
    problems.push('Amount must be between 10,000 and 10,000,000')
  }
  if (form.tenureMonths === '' || !Number.isInteger(tenure) || tenure < 6 || tenure > 360) {
    problems.push('Tenure must be a whole number between 6 and 360 months')
  }
  if (purpose.length < 10 || purpose.length > 200) {
    problems.push('Purpose must be between 10 and 200 characters')
  }
  return problems
}
function RequestFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(EMPTY_FORM)
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!isEdit) return
    const load = async () => {
      try {
        const result = await getRequest(id)
        const item = result.data
        setForm({
          loanType: item.loanType,
          amount: String(item.amount),
          tenureMonths: String(item.tenureMonths),
          purpose: item.purpose,
        })
      } catch (error) {
        setProblems([getApiError(error).message])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isEdit])
  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }
  const handleSubmit = async (event) => {
    event.preventDefault()
    const found = validate(form)
    if (found.length > 0) {
      setProblems(found)
      return
    }
    setProblems([])
    setBusy(true)
    const payload = {
      loanType: form.loanType,
      amount: Number(form.amount),
      tenureMonths: Number(form.tenureMonths),
      purpose: form.purpose.trim(),
    }
    try {
      const result = isEdit ? await updateDraft(id, payload) : await createDraft(payload)
      navigate(`/requests/${result.data._id}`, { state: { message: result.message } })
    } catch (error) {
      const apiError = getApiError(error)
      setProblems(apiError.errors.length > 0 ? apiError.errors : [apiError.message])
      setBusy(false)
    }
  }
  if (loading) return <p>Loading...</p>
  return (
    <main>
      <p>
        <Link to={isEdit ? `/requests/${id}` : '/requests'}>Back</Link>
      </p>
      <h1>{isEdit ? 'Edit draft' : 'New request'}</h1>
      {problems.length > 0 && (
        <div role="alert">
          {problems.map((problem) => (
            <p key={problem}>{problem}</p>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <p>
          <label htmlFor="loanType">Loan type</label>
          <br />
          <select id="loanType" name="loanType" value={form.loanType} onChange={handleChange}>
            {LOAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="amount">Amount</label>
          <br />
          <input
            id="amount"
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
          />
        </p>
        <p>
          <label htmlFor="tenureMonths">Tenure (months)</label>
          <br />
          <input
            id="tenureMonths"
            name="tenureMonths"
            type="number"
            value={form.tenureMonths}
            onChange={handleChange}
          />
        </p>
        <p>
          <label htmlFor="purpose">Purpose</label>
          <br />
          <textarea
            id="purpose"
            name="purpose"
            rows="3"
            value={form.purpose}
            onChange={handleChange}
          />
        </p>
        <button type="submit" disabled={busy}>
          Save draft
        </button>
      </form>
    </main>
  )
}
export default RequestFormPage