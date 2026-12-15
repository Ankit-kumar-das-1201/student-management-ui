import React, { useState } from 'react';

const MODES = [
  { id: 'name', label: 'Search by Name', placeholder: 'e.g. Aarav or Sharma', type: 'text' },
  { id: 'email', label: 'Find by Email', placeholder: 'e.g. student@university.edu', type: 'email' },
  { id: 'age', label: 'Older Than Age', placeholder: 'Minimum age (e.g. 21)', type: 'number' },
];

export default function SearchFilterBar({
  activeFilter,
  onApplyFilter,
  onReset,
  loading,
}) {
  const [mode, setMode] = useState(activeFilter?.mode || 'name');
  const [query, setQuery] = useState(activeFilter?.value || '');
  const [inputError, setInputError] = useState('');

  const currentMode = MODES.find((m) => m.id === mode) || MODES[0];

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setQuery('');
    setInputError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setInputError('');

    const trimmed = query.trim();
    if (!trimmed) {
      setInputError('Enter a value to search or filter.');
      return;
    }

    if (mode === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setInputError('Enter a valid email address for exact lookup.');
      return;
    }

    if (mode === 'age') {
      const parsed = Number(trimmed);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 120) {
        setInputError('Enter a valid integer age.');
        return;
      }
      onApplyFilter({ mode, value: parsed });
      return;
    }

    onApplyFilter({ mode, value: trimmed });
  };

  const handleResetClick = () => {
    setQuery('');
    setInputError('');
    onReset();
  };

  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter mode"
          className="inline-flex flex-wrap gap-1 rounded-md border border-stone-200 bg-[#FAF8F5] p-1"
        >
          {MODES.map((tab) => {
            const isSelected = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleModeChange(tab.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  isSelected
                    ? 'bg-[#F5F0EB] text-stone-900 border border-stone-200'
                    : 'border border-transparent text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center lg:max-w-xl">
          <div className="flex-1">
            <label htmlFor="directory-filter-input" className="sr-only">
              {currentMode.label}
            </label>
            <input
              id="directory-filter-input"
              type={currentMode.type}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (inputError) setInputError('');
              }}
              placeholder={currentMode.placeholder}
              min={mode === 'age' ? 0 : undefined}
              step={mode === 'age' ? 1 : undefined}
              className="w-full rounded-md border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-1 focus:ring-[#C2410C]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-[#C2410C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleResetClick}
              disabled={loading && !activeFilter}
              className="rounded-md border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {inputError && (
        <p className="mt-2 text-xs text-[#991B1B]" role="alert">
          {inputError}
        </p>
      )}

      {activeFilter && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 text-xs text-stone-600">
          <span>
            Active filter:{' '}
            <strong className="font-medium text-stone-900">
              {activeFilter.mode === 'name' && `Name contains "${activeFilter.value}"`}
              {activeFilter.mode === 'email' && `Exact email "${activeFilter.value}"`}
              {activeFilter.mode === 'age' && `Age older than ${activeFilter.value}`}
            </strong>
          </span>
          <span className="font-mono text-[11px] text-stone-500">
            Showing filtered results
          </span>
        </div>
      )}
    </div>
  );
}
