import React, { useEffect } from 'react';
import AlertBanner from './AlertBanner';

export default function DeleteConfirmModal({
  student,
  onClose,
  onConfirm,
  deleting,
  error,
}) {
  useEffect(() => {
    if (!student) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !deleting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, deleting, onClose]);

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-md border border-stone-200 bg-white">
        <div className="border-b border-stone-200 px-6 py-4">
          <h2 id="delete-modal-title" className="text-base font-semibold text-stone-900">
            Delete Student Record
          </h2>
        </div>

        <div className="space-y-4 px-6 py-5">
          <AlertBanner variant="error" message={error} />

          <p className="text-sm leading-6 text-stone-600">
            Are you sure you want to remove{' '}
            <strong className="font-semibold text-stone-900">{student.name}</strong>{' '}
            (<span className="font-mono text-xs text-stone-700">{student.email}</span>)? This
            action cannot be undone.
          </p>

          <div className="flex items-center justify-end gap-2.5 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="rounded-md bg-[#991B1B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
