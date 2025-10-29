"use client";
import React, { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import Card from './Card';
import Logo from './Logo';

export default function SignupForm() {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const result = await signup(name, email, password);
      
      if (result) {
        setError(result.message);
        setLoading(false);
      } else {
        // Redirect to home after successful signup
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Signup failed:', err);
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Logo />
          <h1 className="mt-6 text-3xl font-bold text-slate-900">Create an account</h1>
          <p className="mt-2 text-slate-600">Sign up to get started</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green transition-all"
                placeholder="John Doe"
              />
            </div>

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
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green transition-all"
                placeholder="••••••••"
              />
              <p className="mt-2 text-xs text-slate-500">Must be at least 6 characters</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-bottle-green px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:bg-bottle-green-dark transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have an account?{' '}
                <a href="/login" className="font-semibold text-bottle-green hover:text-bottle-green-dark">
                Sign in
              </a>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
