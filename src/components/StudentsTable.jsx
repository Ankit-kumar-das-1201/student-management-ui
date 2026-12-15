import React from 'react';

const SORTABLE_COLUMNS = [
  { key: 'id', label: 'ID', align: 'left' },
  { key: 'name', label: 'Name', align: 'left' },
  { key: 'email', label: 'Email', align: 'left' },
  { key: 'age', label: 'Age', align: 'right' },
];

function SortIndicator({ active, direction }) {
  if (!active) {
    return (
      <span className="ml-1.5 font-mono text-[10px] text-stone-400" aria-hidden="true">
        ↕
      </span>
    );
  }
  return (
    <span className="ml-1.5 font-mono text-[10px] text-[#C2410C]" aria-hidden="true">
      {direction === 'asc' ? '↑' : '↓'}
    </span>
  );
}

export default function StudentsTable({
  students,
  loading,
  isFiltered,
  pageInfo,
  sort,
  pageSize,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}) {
  const [sortField, sortDirection] = (sort || 'id,asc').split(',');

  const handleHeaderClick = (field) => {
    if (isFiltered) return;
    if (sortField === field) {
      onSortChange(`${field},${sortDirection === 'asc' ? 'desc' : 'asc'}`);
    } else {
      onSortChange(`${field},asc`);
    }
  };

  return (
    <div className="overflow-hidden rounded-md border border-stone-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-[#F5F0EB]">
              {SORTABLE_COLUMNS.map((col) => {
                const isActive = !isFiltered && sortField === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 font-medium text-stone-700 ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {isFiltered ? (
                      <span>{col.label}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleHeaderClick(col.key)}
                        className={`inline-flex items-center font-medium text-stone-700 transition-colors hover:text-stone-900 ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        <SortIndicator active={isActive} direction={sortDirection} />
                      </button>
                    )}
                  </th>
                );
              })}
              <th scope="col" className="px-4 py-3 text-right font-medium text-stone-700">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-200">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-10 animate-pulse rounded bg-stone-200/80" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-36 animate-pulse rounded bg-stone-200/80" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-48 animate-pulse rounded bg-stone-200/80" />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="ml-auto h-4 w-8 animate-pulse rounded bg-stone-200/80" />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="ml-auto h-4 w-24 animate-pulse rounded bg-stone-200/80" />
                  </td>
                </tr>
              ))
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <p className="text-sm font-medium text-stone-900">
                    No students found
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {isFiltered
                      ? 'Try adjusting your search query or reset filters to view the full directory.'
                      : 'Add your first student record using the "+ Add Student" button above.'}
                  </p>
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-stone-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-stone-500">
                    #{student.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">
                    {student.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-stone-600">
                    {student.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-stone-700">
                    {student.age}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(student)}
                        className="rounded border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(student)}
                        className="rounded border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2]"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isFiltered && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-200 bg-[#FAF8F5] px-4 py-3 sm:flex-row">
          <div className="flex items-center gap-3 text-xs text-stone-600">
            <label htmlFor="page-size-select" className="font-medium">
              Rows per page
            </label>
            <select
              id="page-size-select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded border border-stone-200 bg-white px-2 py-1 font-mono text-xs tabular-nums text-stone-800 focus:border-[#C2410C] focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-stone-600">
              Page {pageInfo.totalPages === 0 ? 0 : pageInfo.number + 1} of{' '}
              {pageInfo.totalPages}
              <span className="ml-2 text-stone-400">
                ({pageInfo.totalElements} total)
              </span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={loading || pageInfo.first || pageInfo.number <= 0}
                onClick={() => onPageChange(pageInfo.number - 1)}
                className="rounded border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={
                  loading ||
                  pageInfo.last ||
                  pageInfo.totalPages === 0 ||
                  pageInfo.number + 1 >= pageInfo.totalPages
                }
                onClick={() => onPageChange(pageInfo.number + 1)}
                className="rounded border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
