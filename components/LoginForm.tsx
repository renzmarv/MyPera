"use client";
import React, { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import Card from './Card';
import Logo from './Logo';

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      
      if (result) {
        setError(result.message);
        setLoading(false);
      } else {
        // Redirect to home after successful login
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Login failed:', err);
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Logo />
          <h1 className="mt-6 text-3xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-2 text-slate-600">Sign in to your account</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green transition-all"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-bottle-green px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:bg-bottle-green-dark transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Don't have an account?{' '}
                <a href="/signup" className="font-semibold text-bottle-green hover:text-bottle-green-dark">
                Sign up
              </a>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center mb-3">Demo credentials:</p>
            <div className="space-y-2 text-xs">
              <button
                onClick={() => {
                  setEmail('john@example.com');
                  setPassword('password123');
                }}
                className="block w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
              >
                👤 Admin: john@example.com
              </button>
              <button
                onClick={() => {
                  setEmail('moderator@example.com');
                  setPassword('password123');
                }}
                className="block w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
              >
                👮 Moderator: moderator@example.com
              </button>
              <button
                onClick={() => {
                  setEmail('pro@example.com');
                  setPassword('password123');
                }}
                className="block w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
              >
                ⭐ Pro: pro@example.com
              </button>
              <button
                onClick={() => {
                  setEmail('user@example.com');
                  setPassword('password123');
                }}
                className="block w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
              >
                👤 User: user@example.com
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
