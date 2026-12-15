import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GOOGLE_OAUTH_URL, getAccessToken, loginUser, saveAccessToken } from '../api/authApi';
import { extractApiError } from '../api/axiosClient';
import AlertBanner from '../components/AlertBanner';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.message || '');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const oauthToken = params.get('token') || params.get('accessToken');
    if (oauthToken) {
      saveAccessToken(oauthToken);
      navigate('/dashboard', { replace: true });
      return;
    }

    if (getAccessToken()) {
      navigate('/dashboard', { replace: true });
    }
  }, [location.search, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginUser({
        username: username.trim(),
        password,
      });
      if (!data?.accessToken) {
        setError('Login succeeded, but no access token was returned by the server.');
        return;
      }
      saveAccessToken(data.accessToken);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Invalid username or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = GOOGLE_OAUTH_URL;
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F5] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
            Student Directory
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Access and manage the student roster.
          </p>
        </div>

        <div className="rounded-md border border-stone-200 bg-white p-6 sm:p-8">
          <div className="space-y-4">
            <AlertBanner variant="success" message={notice} onDismiss={() => setNotice('')} />
            <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
          </div>

          <form onSubmit={handleSubmit} className="mt-2 space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-stone-800"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-1 focus:ring-[#C2410C]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-stone-800"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-1 focus:ring-[#C2410C]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#C2410C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-stone-200" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
              or
            </span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-2.5 rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-50"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

          <p className="mt-6 text-center text-sm text-stone-600">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-[#C2410C] underline-offset-4 hover:text-[#9A3412] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
