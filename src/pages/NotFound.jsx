import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="notfound-page">
      <h1 className="notfound-code">404</h1>
      <p className="notfound-msg">Page not found</p>
      <Link to="/" className="notfound-link">
        Back to dashboard
      </Link>
    </main>
  )
}
