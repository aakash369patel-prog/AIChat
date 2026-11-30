export default function AdminPagination({ meta, onPageChange, className = '' }) {
  if (!meta || meta.last_page <= 1) {
    return null
  }

  const page = meta.current_page ?? 1
  const last = meta.last_page ?? 1
  const total = meta.total ?? 0

  return (
    <div
      className={`mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400 ${className}`}
    >
      <p>
        Page {page} of {last}
        {total ? ` · ${total} total` : ''}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-600 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-800"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= last}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-600 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-800"
        >
          Next
        </button>
      </div>
    </div>
  )
}