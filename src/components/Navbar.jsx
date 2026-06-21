import Cookies from 'js-cookie'
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    Cookies.remove('jwt_token')
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to="/"
          className="navbar-brand"
          aria-label="Go to dashboard home"
        >
          Go Business
        </Link>

        <nav aria-label="Primary">
          <ul className="navbar-nav">
            <li>
              <Link to="/">Home</Link>
            </li>
          </ul>
        </nav>

        <div className="navbar-right">
          <button className="btn-pill" type="button" aria-label="Try for free">
            Try for free
          </button>
          <button
            id="logout-btn"
            className="btn-logout"
            type="button"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  )
}
