import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  // Authoritative server-side user & role verification on mount
  useEffect(() => {
    const verifyUserWithServer = async () => {
      const stored = localStorage.getItem('user');
      const token = stored ? JSON.parse(stored)?.token : null;

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (data && data._id) {
          const freshUser = { ...data, token };
          setUser(freshUser);
          localStorage.setItem('user', JSON.stringify(freshUser));
        } else {
          logout();
        }
      } catch (err) {
        console.warn('[AUTH] Token verification failed on server. Logging out.');
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyUserWithServer();
  }, []);

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);