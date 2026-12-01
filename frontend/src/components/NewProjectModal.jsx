import { useEffect, useState } from 'react'

export default function NewProjectModal({
  open,
  onClose,
  onSubmit,
  busy = false,
  error = '',
}) {
  const [folderName, setFolderName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (open) {
      setFolderName('')
      setDescription('')
    }
  }, [open])

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const name = folderName.trim()
    if (!name) return
    onSubmit?.({ folderName: name, description: description.trim() })
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-6 shadow-2xl"
        role="dialog"
        aria-labelledby="new-project-title"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="new-project-title" className="text-lg font-semibold text-[var(--chat-text)]">
          New project
        </h2>
        <p className="mt-1 text-sm text-[var(--chat-text-muted)]">
          Group chats and add instructions the AI will follow in this project.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="project-folder-name"
              className="mb-1 block text-xs font-medium uppercase tracking-wide text-[var(--chat-text-muted)]"
            >
              Project name
            </label>
            <input
            id="project-folder-name"
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="e.g. Homework help"
            maxLength={255}
            autoFocus
            disabled={busy}
            className="w-full rounded-xl border border-[var(--chat-border)] bg-[var(--chat-bg)] px-3 py-2.5 text-sm text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)] focus:border-[var(--chat-accent-strong)] disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-1 block text-xs font-medium uppercase tracking-wide text-[var(--chat-text-muted)]"
            >
              Instructions
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional — e.g. tone, goals, or files to prioritize"
              rows={3}
              maxLength={2000}
              disabled={busy}
              className="w-full resize-none rounded-xl border border-[var(--chat-border)] bg-[var(--chat-bg)] px-3 py-2.5 text-sm text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)] focus:border-[var(--chat-accent-strong)] disabled:opacity-60"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1 sm:flex-row-reverse sm:justify-start">
            <button
              type="submit"
              disabled={busy || !folderName.trim()}
              className="btn-accent rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {busy ? 'Creating…' : 'Create project'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-xl border border-[var(--chat-border)] px-5 py-2.5 text-sm text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}