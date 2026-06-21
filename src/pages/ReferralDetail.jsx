import { useEffect, useState } from 'react'
import Cookies from 'js-cookie'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'

const BASE_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return dateStr.replace(/-/g, '/')
}

function formatProfit(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function ReferralDetail() {
  const { id } = useParams()
  const [referral, setReferral] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true)
      setNotFound(false)
      const token = Cookies.get('jwt_token')

      try {
        const res = await fetch(`${BASE_URL}?id=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        const json = await res.json()

        if (!res.ok) {
          setNotFound(true)
          return
        }

        const d = json?.data ?? json

        // Shape 1: data is the row itself (object with id)
        if (d && !Array.isArray(d) && d.id !== undefined) {
          if (String(d.id) === String(id)) {
            setReferral(d)
            return
          }
        }

        // Shape 2: data.referrals array
        const list = d?.referrals ?? (Array.isArray(d) ? d : [])
        const found = list.find((r) => String(r.id) === String(id))

        if (found) {
          setReferral(found)
        } else {
          setNotFound(true)
        }
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [id])

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="loading-state">
            <div className="spinner" aria-hidden="true" />
            Loading referral…
          </div>
        </div>
      </>
    )
  }

  if (notFound || !referral) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <Link to="/" className="detail-back-link">
            ← Back to dashboard
          </Link>
          <h1 className="detail-title">Referral not found</h1>
          <p className="detail-subtitle">
            No referral matched ID <strong>{id}</strong>.
          </p>
        </div>
      </>
    )
  }

  // Get short service abbreviation for badge (first word, max 5 chars)
  const badgeText = (referral.serviceName ?? '').split(' ')[0].slice(0, 5).toUpperCase()

  return (
    <>
      <Navbar />

      <div className="page-container">
        <Link to="/" className="detail-back-link" aria-label="Back to dashboard">
          ← Back to dashboard
        </Link>

        <h1 className="detail-title">Referral Details</h1>
        <p className="detail-subtitle">Full information for this referral partner.</p>

        <div className="detail-card">
          {/* Card Header */}
          <div className="detail-card-header">
            <h2 className="detail-name">{referral.name}</h2>
            <span className="service-badge" aria-label={`Service: ${referral.serviceName}`}>
              {badgeText}
            </span>
          </div>

          {/* Definition list */}
          <dl>
            <div className="detail-row">
              <dt className="detail-dt">Referral ID</dt>
              <dd className="detail-dd">{referral.id}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-dt">Name</dt>
              <dd className="detail-dd">{referral.name}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-dt">Service Name</dt>
              <dd className="detail-dd">{referral.serviceName}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-dt">Date</dt>
              <dd className="detail-dd">{formatDate(referral.date)}</dd>
            </div>
            <div className="detail-row">
              <dt className="detail-dt">Profit</dt>
              <dd className="detail-dd">{formatProfit(referral.profit)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </>
  )
}
