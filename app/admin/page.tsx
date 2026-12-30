'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      localStorage.setItem('adminAuth', 'true');
      router.push('/admin/dashboard');
    } else {
      setError('Incorrect password.');
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-sm font-medium text-brand-600 uppercase tracking-wide">
            Tayo&apos;s Store
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-ink-900">Admin sign in</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface rounded-xl border border-border shadow-soft p-6 space-y-4"
        >
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-ink-800 mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}