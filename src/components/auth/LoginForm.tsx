'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { logIn } from '@/lib/auth';
import { ROUTES } from '@/lib/constants';
import Image from 'next/image';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = logIn(email, password);

    if (result.success) {
      router.push(ROUTES.DASHBOARD);
    } else {
      setError(result.error);
    }

    setLoading(false);
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-8">
        <div
          className="inline-flex w-24 h-24 items-center justify-center mb-4"
        >
          <Image
            src="/icons/icon-192.png"
            alt="habit logo"
            width={200}
            height={200}
           />
        </div>
        <h1
          className="text-3xl font-bold text-gray-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Welcome to Habit Tracker
        </h1>
        <p className="mt-1 text-sm text-gray-500">Change Your Life, One Habit at a Time</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl text-sm font-medium text-red-800 bg-red-50 border border-red-200"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Email address
          </label>
          <input
            id="login-email"            
            data-testid="auth-login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="yours@email.com"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Password
          </label>
          <input
            id="login-password"
            data-testid="auth-login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          data-testid="auth-login-submit"
          disabled={loading}
          className="btn-primary w-full mt-2"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Don&apos;t have an account?{' '}
        <Link
          href={ROUTES.SIGNUP}
          className="font-medium text-forest-700 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
