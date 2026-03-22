import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('nt_token'))

  useEffect(() => {
    const saved = localStorage.getItem('nt_user')
    if (saved && token) {
      try { setUser(JSON.parse(saved)) } catch {}
    }
  }, [])

  const login = (tokenVal, userData) => {
    localStorage.setItem('nt_token', tokenVal)
    localStorage.setItem('nt_user', JSON.stringify(userData))
    setToken(tokenVal)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('nt_token')
    localStorage.removeItem('nt_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
