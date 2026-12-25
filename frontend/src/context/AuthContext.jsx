import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from './ToastContext';

const USERS_KEY = 'rohitstore-users';
const SESSION_KEY = 'rohitstore-session';

export const DEMO_ACCOUNTS = [
  {
    id: 'u-1',
    name: 'Rohit Customer',
    email: 'user@rohitstore.com',
    password: 'user123',
    role: 'user',
  },
  {
    id: 's-1',
    name: 'Rohit Seller',
    email: 'seller@rohitstore.com',
    password: 'seller123',
    role: 'seller',
  },
  {
    id: 'a-1',
    name: 'Rohit Sawase',
    email: 'admin@rohitstore.com',
    password: 'admin123',
    role: 'admin',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [users, setUsers] = useState(() => {
    const saved = readJson(USERS_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEMO_ACCOUNTS;
  });

  const [currentUser, setCurrentUser] = useState(() => readJson(SESSION_KEY, null));

  useEffect(() => writeJson(USERS_KEY, users), [users]);
  useEffect(() => {
    if (currentUser) writeJson(SESSION_KEY, currentUser);
    else {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // ignore
      }
    }
  }, [currentUser]);

  const login = useCallback(
    (email, password) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const found = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );
      if (!found) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      const sessionUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
      };
      setCurrentUser(sessionUser);
      toast.success('Signed in', `Welcome back, ${sessionUser.name} (${sessionUser.role}).`);
      return { ok: true, user: sessionUser };
    },
    [users, toast]
  );

  const register = useCallback(
    ({ name, email, password, role }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      if (!name?.trim()) return { ok: false, error: 'Full name is required.' };
      if (!normalizedEmail || !normalizedEmail.includes('@')) {
        return { ok: false, error: 'Enter a valid email address.' };
      }
      if (!password || password.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const safeRole = role === 'seller' ? 'seller' : 'user';
      const newAccount = {
        id: `${safeRole[0]}-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: safeRole,
      };
      setUsers((prev) => [...prev, newAccount]);
      const sessionUser = {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        role: newAccount.role,
      };
      setCurrentUser(sessionUser);
      toast.success('Account created', `Signed in as ${sessionUser.name} (${sessionUser.role}).`);
      return { ok: true, user: sessionUser };
    },
    [users, toast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    toast.info('Signed out', 'You have been logged out.');
  }, [toast]);

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      role: currentUser?.role || null,
      isUser: currentUser?.role === 'user',
      isSeller: currentUser?.role === 'seller',
      isAdmin: currentUser?.role === 'admin',
      login,
      register,
      logout,
    }),
    [currentUser, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
