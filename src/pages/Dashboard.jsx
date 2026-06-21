import { useEffect, useRef, useState } from 'react'
import Cookies from 'js-cookie'
import { useNavigate } from 'react-router-dom'
import MetricCard from '../components/MetricCard'
import Navbar from '../components/Navbar'
import Pagination from '../components/Pagination'

const BASE_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'
const PAGE_SIZE = 10

// Format date YYYY-MM-DD → YYYY/MM/DD
function formatDate(dateStr) {
  if (!dateStr) return '—'
  return dateStr.replace(/-/g, '/')
}

// Format profit as USD, no decimals
function formatProfit(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function Dashboard() {
  const navigate = useNavigate()

  // API data
  const [metrics, setMetrics] = useState([])
  const [serviceSummary, setServiceSummary] = useState(null)
  const [referralShare, setReferralShare] = useState({ link: '', code: '' })
  const [referrals, setReferrals] = useState([])

  // UI state
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('desc')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const searchTimeout = useRef(null)

  // Parse API response (handles both nested data.* and flat shapes)
  const parseResponse = (json) => {
    const d = json?.data ?? json
    setMetrics(d?.metrics ?? [])
    setServiceSummary(d?.serviceSummary ?? null)
    setReferralShare(d?.referral ?? { link: '', code: '' })
    setReferrals(d?.referrals ?? [])
  }

  const fetchData = async (searchVal, sortVal) => {
    setLoading(true)
    setError('')
    const token = Cookies.get('jwt_token')

    try {
      const params = new URLSearchParams()
      if (searchVal) params.set('search', searchVal)
      params.set('sort', sortVal)

      const url = `${BASE_URL}?${params.toString()}`
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const json = await res.json()

      if (!res.ok) {
        const msg = json?.message ?? `Error ${res.status}`
        setError(`${msg} (${res.status})`)
        return
      }

      parseResponse(json)
    } catch (err) {
      setError('Failed to load referrals. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    fetchData('', 'desc')
  }, [])

  // Search (debounced 400ms) → re-fetch, reset page
  const handleSearchChange = (e) => {
    const val = e.target.value
    setSearch(val)
    setPage(1)
    clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => {
      fetchData(val, sort)
    }, 400)
  }

  // Sort → re-fetch immediately, reset page
  const handleSortChange = (e) => {
    const val = e.target.value
    setSort(val)
    setPage(1)
    fetchData(search, val)
  }

  // Copy to clipboard
  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'link') {
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2000)
      } else {
        setCopiedCode(true)
        setTimeout(() => setCopiedCode(false), 2000)
      }
    } catch {
      // Fallback
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
  }

  // Client-side pagination
  const totalItems = referrals.length
  const paginatedRows = referrals.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  )

  return (
    <>
      <Navbar />

      <div className="page-container">
        {/* Page Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Referral Dashboard</h1>
          <p className="dashboard-subtitle">
            Track your referrals, earnings, and partner activity in one place.
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="error-state" role="alert" id="dashboard-error">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && !error && (
          <div className="loading-state" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            Loading referrals…
          </div>
        )}

        {!loading && (
          <>
            {/* ── Overview ─────────────────────────────────── */}
            <section
              className="section-card"
              role="region"
              aria-label="Overview metrics"
              id="overview-section"
            >
              <h2 className="section-title">Overview</h2>
              <div className="metrics-grid">
                {metrics.map((m, i) => (
                  <MetricCard
                    key={m.id ?? i}
                    label={m.label}
                    value={m.value}
                    index={i}
                  />
                ))}
              </div>
            </section>

            {/* ── Service Summary ───────────────────────────── */}
            <section
              className="section-card"
              aria-label="Service summary"
              id="service-summary-section"
            >
              <h2 className="section-title">Service summary</h2>
              <table className="service-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Your Referrals</th>
                    <th>Active Referrals</th>
                    <th>Total Ref. Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceSummary ? (
                    <tr>
                      <td>{serviceSummary.service}</td>
                      <td>{serviceSummary.yourReferrals}</td>
                      <td>{serviceSummary.activeReferrals}</td>
                      <td>{serviceSummary.totalRefEarnings}</td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ color: 'var(--color-text-muted)', padding: '16px 0' }}>
                        No service summary available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>

            {/* ── Share Referral ────────────────────────────── */}
            <section
              className="section-card"
              aria-label="Share referral"
              id="share-referral-section"
            >
              <h2 className="section-title">Refer friends and earn more</h2>
              <div className="referral-share-grid">
                {/* Link */}
                <div>
                  <p className="referral-field-label">Your Referral Link</p>
                  <div className="referral-input-row">
                    <input
                      id="referral-link-input"
                      className="referral-input"
                      type="text"
                      readOnly
                      value={referralShare.link}
                      aria-label="Your referral link"
                    />
                    <button
                      id="copy-link-btn"
                      className={`btn-copy${copiedLink ? ' copied' : ''}`}
                      type="button"
                      onClick={() => copyToClipboard(referralShare.link, 'link')}
                      aria-label="Copy referral link"
                    >
                      {copiedLink ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* Code */}
                <div>
                  <p className="referral-field-label">Your Referral Code</p>
                  <div className="referral-input-row">
                    <input
                      id="referral-code-input"
                      className="referral-input"
                      type="text"
                      readOnly
                      value={referralShare.code}
                      aria-label="Your referral code"
                    />
                    <button
                      id="copy-code-btn"
                      className={`btn-copy${copiedCode ? ' copied' : ''}`}
                      type="button"
                      onClick={() => copyToClipboard(referralShare.code, 'code')}
                      aria-label="Copy referral code"
                    >
                      {copiedCode ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ── All Referrals ─────────────────────────────── */}
            <section
              className="section-card"
              aria-label="All referrals"
              id="all-referrals-section"
            >
              <h2 className="section-title">All referrals</h2>

              {/* Controls */}
              <div className="table-controls">
                <span className="search-label" id="search-label">
                  Search
                </span>
                <input
                  id="search-input"
                  className="search-input"
                  type="search"
                  placeholder="Name or service…"
                  value={search}
                  onChange={handleSearchChange}
                  aria-label="Search referrals"
                  aria-labelledby="search-label"
                />

                <div className="sort-control">
                  <label className="sort-label" htmlFor="sort-select">
                    Sort by date
                  </label>
                  <select
                    id="sort-select"
                    className="sort-select"
                    value={sort}
                    onChange={handleSortChange}
                    aria-label="Sort referrals by date"
                  >
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <table className="referrals-table" aria-label="Referrals list">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Service</th>
                    <th scope="col">Date</th>
                    <th scope="col">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.length === 0 ? (
                    <tr className="empty-row">
                      <td colSpan={4}>No matching entries</td>
                    </tr>
                  ) : (
                    paginatedRows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => navigate(`/referral/${row.id}`)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ')
                            navigate(`/referral/${row.id}`)
                        }}
                        aria-label={`View details for ${row.name}`}
                      >
                        <td>{row.name}</td>
                        <td>{row.serviceName}</td>
                        <td>{formatDate(row.date)}</td>
                        <td className="profit-cell">{formatProfit(row.profit)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              <Pagination
                currentPage={page}
                totalItems={totalItems}
                onPageChange={(p) => setPage(p)}
              />
            </section>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <span className="footer-brand">Go Business</span>
          <nav aria-label="Footer">
            <ul className="footer-nav">
              <li><a href="#">About</a></li>
              <li><a href="#">Privacy</a></li>
            </ul>
          </nav>
          <span className="footer-copy">© 2024 Go Business Inc.</span>
        </div>
      </footer>
    </>
  )
}
