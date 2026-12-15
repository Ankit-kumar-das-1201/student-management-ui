import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAccessToken, registerUser } from '../api/authApi';
import { extractApiError } from '../api/axiosClient';
import AlertBanner from '../components/AlertBanner';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (getAccessToken()) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!username.trim() || !password) {
      setError('Both username and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await registerUser({
        username: username.trim(),
        password,
      });
      const msg = response?.message || 'Registration successful. Please sign in.';
      setSuccessMessage(msg);

      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { message: msg },
        });
      }, 900);
    } catch (err) {
      setError(extractApiError(err, 'Unable to register account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F5] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
            Student Directory
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            Create an account
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Register credentials to access the student directory.
          </p>
        </div>

        <div className="rounded-md border border-stone-200 bg-white p-6 sm:p-8">
          <div className="space-y-4">
            <AlertBanner variant="success" message={successMessage} />
            <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
          </div>

          <form onSubmit={handleSubmit} className="mt-2 space-y-5" noValidate>
            <div>
              <label
                htmlFor="register-username"
                className="block text-sm font-medium text-stone-800"
              >
                Username
              </label>
              <input
                id="register-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-1 focus:ring-[#C2410C]"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-stone-800"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-1 focus:ring-[#C2410C]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || Boolean(successMessage)}
              className="w-full rounded-md bg-[#C2410C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-medium text-[#C2410C] underline-offset-4 hover:text-[#9A3412] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
