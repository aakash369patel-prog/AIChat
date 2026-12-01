import { useEffect, useState } from 'react'

export default function ProjectHome({
  project,
  chats,
  saving,
  onSaveProject,
  onSelectChat,
  onNewChat,
}) {
  const [name, setName] = useState(project?.name ?? '')
  const [instructions, setInstructions] = useState(project?.description ?? '')

  useEffect(() => {
    setName(project?.name ?? '')
    setInstructions(project?.description ?? '')
  }, [project?.id, project?.name, project?.description])

  const handleSave = () => {
    const nextName = name.trim()
    if (!nextName) return
    onSaveProject?.({
      name: nextName,
      description: instructions.trim() || null,
    })
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--chat-surface-elevated)] text-[var(--chat-accent)]">
          <FolderIcon className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSave}
            disabled={saving}
            className="w-full border-0 bg-transparent text-xl font-semibold text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)]"
            placeholder="Project name"
          />
        </div>
      </div>

      <div className="mb-8">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[var(--chat-text-muted)]">
          Instructions
        </label>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          onBlur={handleSave}
          disabled={saving}
          rows={4}
          placeholder="Add instructions to tailor responses in this project (like ChatGPT projects)."
          className="w-full resize-none rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface-elevated)] px-4 py-3 text-sm leading-relaxed text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)] focus:border-[var(--chat-accent-strong)] disabled:opacity-60"
        />
        <p className="mt-2 text-xs text-[var(--chat-text-muted)]">
          Chats in this project use these instructions as context for the AI.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-[var(--chat-border-subtle)] pb-2">
        <h3 className="text-sm font-medium text-[var(--chat-text)]">Chats in this project</h3>
        <button
          type="button"
          onClick={onNewChat}
          className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--chat-accent)] hover:bg-[var(--chat-accent-surface)]"
        >
          New chat
        </button>
      </div>

      {chats.length === 0 ? (
        <p className="py-8 text-center text-sm text-[var(--chat-text-muted)]">
          No chats yet. Start typing below or click New chat.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--chat-border-subtle)]">
          {chats.map((chat) => (
            <li key={chat.id}>
              <button
                type="button"
                onClick={() => onSelectChat(chat.id)}
                className="flex w-full items-center gap-2 rounded-xl px-2 py-3 text-left text-sm text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] hover:text-[var(--chat-text)]"
              >
                <ChatBubbleIcon className="h-4 w-4 shrink-0 opacity-60" />
                <span className="truncate">{chat.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function FolderIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12.75V6A2.25 2.25 0 014.5 3.75h4.586a1 1 0 01.707.293l1.414 1.414a1 1 0 00.707.293H19.5A2.25 2.25 0 0121.75 9v9.75A2.25 2.25 0 0119.5 21h-15a2.25 2.25 0 01-2.25-2.25z"
      />
    </svg>
  )
}

function ChatBubbleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.625 9.75h6.75M8.625 12.75h4.125M21 12c0 4.556-4.03 8.25-9 8.25a9.77 9.77 0 01-4.125-.9L3 21l.975-4.275A8.214 8.214 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
      />
    </svg>
  )
}