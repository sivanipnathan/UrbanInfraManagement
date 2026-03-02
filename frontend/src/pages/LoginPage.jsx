import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validateUser } from '../services/api'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.')
      return
    }
    setLoading(true)
    try {
      const user = await validateUser(username, password)
      login(user)
      navigate('/dashboard')
    } catch (err) {
      const msg =
        err?.response?.data?.detail || 'Invalid credentials. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.root}>
      {/* ── Top title bar ── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <span style={styles.headerIcon}>🏙️</span>
          <span style={styles.headerTitle}>Urban Infrastructure Management</span>
        </div>
      </header>

      {/* ── Split body ── */}
      <div style={styles.body}>
        {/* LEFT — login form */}
        <div style={styles.leftPane}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Welcome back</h2>
            <p style={styles.cardSubtitle}>Sign in to your account to continue</p>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.fieldGroup}>
                <label style={styles.label} htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  style={styles.input}
                  autoComplete="username"
                  autoFocus
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label} htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={styles.input}
                  autoComplete="current-password"
                />
              </div>

              {error && <p style={styles.error}>{error}</p>}

              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...(loading ? styles.buttonLoading : {}),
                }}
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT — image */}
        <div style={styles.rightPane}>
          <div style={styles.imageOverlay}>
            <blockquote style={styles.quote}>
              "Building the infrastructure of tomorrow, today."
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
  },

  /* Header */
  header: {
    background: 'linear-gradient(90deg, #1a365d 0%, #2b6cb0 100%)',
    padding: '0 2rem',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
    flexShrink: 0,
  },
  headerInner: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  headerIcon: {
    fontSize: '1.6rem',
  },
  headerTitle: {
    color: '#fff',
    fontSize: '1.25rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
  },

  /* Body split */
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },

  /* Left pane */
  leftPane: {
    width: '45%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f7fafc',
    padding: '2rem',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    background: '#ffffff',
    borderRadius: '16px',
    padding: '2.5rem',
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
  },
  cardTitle: {
    fontSize: '1.6rem',
    fontWeight: 700,
    color: '#1a365d',
    marginBottom: '0.4rem',
  },
  cardSubtitle: {
    fontSize: '0.9rem',
    color: '#718096',
    marginBottom: '2rem',
  },

  /* Form */
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#2d3748',
  },
  input: {
    padding: '0.7rem 1rem',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    fontSize: '0.95rem',
    color: '#2d3748',
    outline: 'none',
    transition: 'border-color 0.2s',
    background: '#f7fafc',
  },
  error: {
    fontSize: '0.85rem',
    color: '#e53e3e',
    background: '#fff5f5',
    border: '1px solid #feb2b2',
    borderRadius: '6px',
    padding: '0.5rem 0.8rem',
  },
  button: {
    marginTop: '0.5rem',
    padding: '0.8rem',
    borderRadius: '8px',
    border: 'none',
    background: 'linear-gradient(90deg, #1a365d 0%, #2b6cb0 100%)',
    color: '#fff',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
    letterSpacing: '0.02em',
  },
  buttonLoading: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },

  /* Right pane */
  rightPane: {
    flex: 1,
    backgroundImage:
      'url(https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&auto=format&fit=crop)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  imageOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, rgba(26,54,93,0.65) 0%, rgba(43,108,176,0.45) 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '3rem',
  },
  quote: {
    color: '#fff',
    fontSize: '1.2rem',
    fontStyle: 'italic',
    fontWeight: 400,
    maxWidth: '420px',
    lineHeight: 1.6,
    borderLeft: '4px solid rgba(255,255,255,0.6)',
    paddingLeft: '1rem',
  },
}
