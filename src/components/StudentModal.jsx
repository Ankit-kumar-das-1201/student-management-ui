import React, { useEffect, useState } from 'react';
import AlertBanner from './AlertBanner';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StudentModal({
  isOpen,
  mode,
  initialStudent,
  onClose,
  onSubmit,
  submitting,
  serverError,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialStudent) {
      setName(initialStudent.name ?? '');
      setEmail(initialStudent.email ?? '');
      setAge(initialStudent.age != null ? String(initialStudent.age) : '');
    } else {
      setName('');
      setEmail('');
      setAge('');
    }
    setFieldErrors({});
  }, [isOpen, mode, initialStudent]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const parsedAge = Number(age);

    if (!trimmedName) {
      errors.name = 'Name is required.';
    }
    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (age === '' || age === null) {
      errors.age = 'Age is required.';
    } else if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 100) {
      errors.age = 'Age must be a whole number between 18 and 100.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      email: email.trim(),
      age: Number(age),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-md rounded-md border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div>
            <h2 id="student-modal-title" className="text-base font-semibold text-stone-900">
              {mode === 'edit' ? 'Edit Student' : 'Add Student'}
            </h2>
            {mode === 'edit' && initialStudent?.id != null && (
              <p className="mt-0.5 font-mono text-xs text-stone-500">
                Record #{initialStudent.id}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded px-2 py-1 text-xs font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          <AlertBanner variant="error" message={serverError} />

          <div>
            <label htmlFor="student-name" className="block text-sm font-medium text-stone-800">
              Full Name
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="e.g. Priya Verma"
              className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-1 ${
                fieldErrors.name
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]'
                  : 'border-stone-200 focus:border-[#C2410C] focus:ring-[#C2410C]'
              }`}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-email" className="block text-sm font-medium text-stone-800">
              Email Address
            </label>
            <input
              id="student-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="e.g. priya.verma@example.edu"
              className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2 font-mono text-sm text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:outline-none focus:ring-1 ${
                fieldErrors.email
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]'
                  : 'border-stone-200 focus:border-[#C2410C] focus:ring-[#C2410C]'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="student-age" className="block text-sm font-medium text-stone-800">
              Age <span className="font-normal text-stone-500">(18 – 100)</span>
            </label>
            <input
              id="student-age"
              type="number"
              min={18}
              max={100}
              step={1}
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                if (fieldErrors.age) setFieldErrors((prev) => ({ ...prev, age: '' }));
              }}
              placeholder="e.g. 21"
              className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2 font-mono text-sm text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:outline-none focus:ring-1 ${
                fieldErrors.age
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]'
                  : 'border-stone-200 focus:border-[#C2410C] focus:ring-[#C2410C]'
              }`}
            />
            {fieldErrors.age && (
              <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.age}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#C2410C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? mode === 'edit'
                  ? 'Saving...'
                  : 'Adding...'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
