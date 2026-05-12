import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cp_user')); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cp_token') || null);

  const login = (userData, tokenData) => {
    localStorage.setItem('cp_user', JSON.stringify(userData));
    localStorage.setItem('cp_token', tokenData);
    setUser(userData);
    setToken(tokenData);
  };

  const logout = () => {
    localStorage.removeItem('cp_user');
    localStorage.removeItem('cp_token');
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
