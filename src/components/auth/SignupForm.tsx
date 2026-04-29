'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signUp } from '@/lib/auth';
import { ROUTES } from '@/lib/constants';
import Image from 'next/image';

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = signUp(email, password);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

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
          Get started
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Create your free account today
        </p>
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
            htmlFor="signup-email"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Email address
          </label>
          <input
            id="signup-email"
            data-testid="auth-signup-email"
            type="email"
            autoComplete="email"
            required
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Password
          </label>
          <input
            id="signup-password"
            data-testid="auth-signup-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="Choose a password"
          />
        </div>

        <button
          type="submit"
          data-testid="auth-signup-submit"
          disabled={loading}
          className="btn-primary w-full mt-2"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link
          href={ROUTES.LOGIN}
          className="font-medium text-forest-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
