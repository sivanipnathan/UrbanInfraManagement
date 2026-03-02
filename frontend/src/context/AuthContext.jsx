const SESSION_KEY = 'uim_user'

export function useAuth() {
  const user = (() => {
    const stored = sessionStorage.getItem(SESSION_KEY)
    return stored ? JSON.parse(stored) : null
  })()

  const login = (userData) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(userData))
  }

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY)
  }

  return { user, login, logout }
}
