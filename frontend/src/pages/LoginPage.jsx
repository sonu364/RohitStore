import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';

const ROLE_META = {
  user: { label: 'Customer', desc: 'Browse, add to bag & order' },
  seller: { label: 'Seller', desc: 'Add & manage product listings' },
  admin: { label: 'Admin', desc: 'Approve or reject listings' },
};

export function LoginPage() {
  const { login, register, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '';

  const [mode, setMode] = useState('login'); // login | register
  const [selectedRole, setSelectedRole] = useState('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const routeByRole = (role) => {
    if (redirectTo && redirectTo !== '/login') {
      navigate(redirectTo, { replace: true });
      return;
    }
    if (role === 'admin') navigate('/admin', { replace: true });
    else if (role === 'seller') navigate('/seller', { replace: true });
    else navigate('/', { replace: true });
  };

  const handleQuickFill = (acc) => {
    setMode('login');
    setSelectedRole(acc.role);
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      routeByRole(res.user.role);
    } else {
      const res = register({ name, email, password, role: selectedRole });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      routeByRole(res.user.role);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 py-4">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-zinc-900">
          {mode === 'login' ? 'Sign in to RohitStore' : 'Create your account'}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Choose Customer, Seller, or Admin access to continue.
        </p>
      </div>

      {currentUser && (
        <div className="box-card flex items-center justify-between gap-3 bg-teal-50/70 px-4 py-3 text-xs text-teal-900">
          <span>
            Signed in as <strong>{currentUser.name}</strong> ({currentUser.role})
          </span>
          <button
            type="button"
            onClick={logout}
            className="font-semibold text-teal-800 underline hover:opacity-80"
          >
            Sign out
          </button>
        </div>
      )}

      <div className="box-card overflow-hidden">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-zinc-200 bg-zinc-50/70 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-3 transition-colors ${
              mode === 'login'
                ? 'border-b-2 border-teal-800 bg-white text-teal-900'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              if (selectedRole === 'admin') setSelectedRole('user');
              setError('');
            }}
            className={`py-3 transition-colors ${
              mode === 'register'
                ? 'border-b-2 border-teal-800 bg-white text-teal-900'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <span className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Account Type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {['user', 'seller'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        selectedRole === r
                          ? 'border-teal-800 bg-teal-50 text-teal-900'
                          : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      <span className="block font-semibold">{ROLE_META[r].label}</span>
                      <span className="text-[11px] opacity-80">{ROLE_META[r].desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="auth-name" className="mb-1 block text-xs font-medium text-zinc-700">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-medium text-zinc-700">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              placeholder="name@rohitstore.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1 block text-xs font-medium text-zinc-700">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <button type="submit" className="btn-blue w-full py-2.5">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>

      {/* Quick Demo Logins */}
      <div className="box-card p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Demo Accounts (click to autofill)
        </p>
        <div className="mt-2.5 space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => handleQuickFill(acc)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left text-xs transition-colors hover:border-teal-700/40 hover:bg-teal-50/50"
            >
              <div>
                <span className="font-semibold capitalize text-zinc-900">
                  {ROLE_META[acc.role].label}
                </span>
                <span className="ml-2 font-mono text-[11px] text-zinc-500">{acc.email}</span>
              </div>
              <span className="font-mono text-[11px] text-zinc-400">{acc.password}</span>
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] text-zinc-400">
          Note: Accounts &amp; approval statuses are stored in browser localStorage; product records save to your Spring Boot backend.
        </p>
      </div>
    </div>
  );
}
