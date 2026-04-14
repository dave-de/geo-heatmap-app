import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('geo_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const DEFAULT_USERS = [
    {
      id: 1,
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'admin123',
      role: 'admin',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  const getUsers = () => {
    const users = localStorage.getItem('geo_users');
    if (!users) {
      localStorage.setItem('geo_users', JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(users);
  };

  const signup = (name, email, password, role) => {
    const users = getUsers();
    if (users.find((u) => u.email === email)) {
      return { success: false, message: 'Email already registered' };
    }
    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      role,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem('geo_users', JSON.stringify(users));
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    localStorage.setItem('geo_user', JSON.stringify(safeUser));
    return { success: true };
  };

  const login = (email, password) => {
    const users = getUsers();
    const found = users.find(
      (u) => u.email === email && u.password === password
    );
    if (!found) {
      return { success: false, message: 'Invalid email or password' };
    }
    const { password: _, ...safeUser } = found;
    setUser(safeUser);
    localStorage.setItem('geo_user', JSON.stringify(safeUser));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('geo_user');
  };

  const isAdmin = user?.role === 'admin';

  const canEdit = (createdBy) => {
    if (!user) return false;
    if (isAdmin) return true;
    return createdBy === user.email;
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading, isAdmin, canEdit }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
