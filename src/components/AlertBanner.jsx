import React from 'react';

export default function AlertBanner({ variant = 'error', message, onDismiss }) {
  if (!message) return null;

  const styles =
    variant === 'success'
      ? 'bg-[#F5F0EB] border-stone-300 text-stone-900'
      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-current opacity-75" />
        <p className="leading-5">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="shrink-0 text-xs font-medium opacity-70 transition-opacity hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
