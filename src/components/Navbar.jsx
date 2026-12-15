import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAccessToken } from '../api/authApi';

export default function Navbar({ user, userLoading }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 4);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    clearAccessToken();
    navigate('/login', { replace: true });
  };

  return (
    <header
      className={`sticky top-0 z-30 bg-[#FAF8F5]/95 transition-colors duration-150 ${
        scrolled ? 'border-b border-stone-200' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-stone-200 bg-white font-mono text-xs font-semibold text-[#C2410C]">
            SD
          </span>
          <div>
            <span className="text-base font-semibold tracking-tight text-stone-900">
              Student Directory
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {userLoading ? (
            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-4 w-24 animate-pulse rounded bg-stone-200/80" />
              <div className="h-5 w-14 animate-pulse rounded bg-stone-200/80" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="hidden text-right sm:block">
                <div className="flex items-center justify-end gap-2">
                  <span className="text-sm font-medium text-stone-900">
                    {user.username || user.email}
                  </span>
                  {user.provider && (
                    <span className="font-mono text-[11px] uppercase tracking-wide text-stone-500">
                      · {user.provider}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] text-stone-500">
                  {user.id != null && <span>ID #{user.id}</span>}
                  {user.email && user.email !== user.username && (
                    <span>· {user.email}</span>
                  )}
                </div>
              </div>

              {Array.isArray(user.roles) && user.roles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  {user.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded border border-stone-200 bg-[#F5F0EB] px-2 py-0.5 font-mono text-[11px] font-medium text-stone-700"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
