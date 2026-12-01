import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import { BrandLockup } from './BrandLogo'
import {
  shouldShowSubscribePlanButton,
  shouldShowUpgradeButton,
} from '../utils/billingCta'

export default function Sidebar({
  projects = [],
  conversations,
  activeId,
  activeProjectId,
  onSelect,
  onSelectProject,
  onNewChat,
  onNewChatInProject,
  onNewProject,
  onDeleteProject,
  onRename,
  onDelete,
  onMoveConversation,
  user,
  usage,
  onLogout,
  isGuest,
  open,
  onClose,
  activeNav = 'chat',
}) {
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [expandedProjects, setExpandedProjects] = useState(() => new Set())

  const ungroupedConversations = conversations.filter((c) => !c.project_id)

  const chatsInProject = (projectId) =>
    conversations.filter((c) => c.project_id === projectId)

  useEffect(() => {
    if (activeProjectId == null) return
    setExpandedProjects((prev) => {
      const next = new Set(prev)
      next.add(activeProjectId)
      return next
    })
  }, [activeProjectId])

  const toggleProjectExpanded = (projectId) => {
    setExpandedProjects((prev) => {
      const next = new Set(prev)
      if (next.has(projectId)) {
        next.delete(projectId)
      } else {
        next.add(projectId)
      }
      return next
    })
  }

  const startRename = (conversation) => {
    setEditingId(conversation.id)
    setEditTitle(conversation.title)
  }

  const submitRename = (id) => {
    const title = editTitle.trim()
    if (title) {
      onRename(id, title)
    }
    setEditingId(null)
  }

  const handleSelect = (id) => {
    onSelect(id)
    onClose?.()
  }

  const handleNewChat = () => {
    onNewChat()
    onClose?.()
  }

  const handleSelectProject = (projectId) => {
    onSelectProject?.(projectId)
    onClose?.()
  }

  const initial = user?.name?.trim()?.[0]?.toUpperCase() || '?'

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] shrink-0 flex-col border-r border-[var(--chat-border-subtle)] bg-[var(--chat-surface)] transition-transform duration-200 ease-out md:static md:z-auto md:w-64 md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="brand-sidebar-header flex items-start gap-2 border-b border-[var(--chat-border-subtle)] px-3 py-3">
          <BrandLockup size="sm" className="min-w-0 flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto shrink-0 rounded-lg p-2 text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] md:hidden"
            aria-label="Close menu"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 px-3 pt-2" aria-label="Main">
          <NavItem to="/" active={activeNav === 'chat'} icon={ChatBubbleIcon} label="Chat" onNavigate={onClose} />
          <NavItem to="/images" active={activeNav === 'images'} icon={ImageNavIcon} label="Images" onNavigate={onClose} />
        </nav>

        <div className="space-y-2 p-3">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--chat-border)] bg-[var(--chat-surface-elevated)] px-3 py-2.5 text-sm font-medium text-[var(--chat-text)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_50%,transparent)] hover:bg-[var(--chat-accent-surface)]"
          >
            <PlusIcon className="h-4 w-4 text-[var(--chat-accent)]" />
            New chat
          </button>
          <button
            type="button"
            onClick={() => onNewProject?.()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--chat-border)] bg-[var(--chat-surface-elevated)] px-3 py-2.5 text-sm font-medium text-[var(--chat-text)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_50%,transparent)] hover:bg-[var(--chat-accent-surface)]"
          >
            <FolderIcon className="h-4 w-4 text-[var(--chat-accent)]" />
            New project
          </button>
        </div>

        {!isGuest && projects.length > 0 && <SectionLabel label="Projects" />}

        <div className="chat-scroll flex-1 overflow-y-auto px-2 pb-2">
          {!isGuest && projects.length > 0 && (
            <ul className="mb-3 space-y-0.5">
              {projects.map((project) => {
                const expanded = expandedProjects.has(project.id)
                const projectChats = chatsInProject(project.id)
                const projectActive = activeProjectId === project.id && activeId == null

                return (
                  <li key={project.id}>
                    <ProjectRow
                      project={project}
                      active={projectActive || (activeProjectId === project.id && activeId != null)}
                      expanded={expanded}
                      onToggle={() => toggleProjectExpanded(project.id)}
                      onOpen={() => handleSelectProject(project.id)}
                      onNewChat={() => {
                        onNewChatInProject?.(project.id)
                        onClose?.()
                      }}
                      onDelete={() => onDeleteProject?.(project.id)}
                    />
                    {expanded && projectChats.length > 0 && (
                      <ul className="mb-1 ml-2 space-y-0.5 border-l border-[var(--chat-border-subtle)] pl-2">
                        {projectChats.map((conversation) => (
                          <ConversationListItem
                            key={conversation.id}
                            conversation={conversation}
                            activeId={activeId}
                            editingId={editingId}
                            editTitle={editTitle}
                            setEditTitle={setEditTitle}
                            setEditingId={setEditingId}
                            projects={projects}
                            nested
                            onSelect={() => handleSelect(conversation.id)}
                            onRename={() => startRename(conversation)}
                            onDelete={() => onDelete(conversation.id)}
                            submitRename={submitRename}
                            onMoveConversation={onMoveConversation}
                          />
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          )}

          <SectionLabel label="Chats" />

          {conversations.length === 0 && (
            <p className="px-3 py-6 text-center text-xs leading-relaxed text-[var(--chat-text-muted)]">
              {isGuest ? 'Sign in to save and sync your conversations' : 'Start a new chat to begin'}
            </p>
          )}
          <ul className="space-y-0.5">
            {ungroupedConversations.map((conversation) => (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                activeId={activeId}
                editingId={editingId}
                editTitle={editTitle}
                setEditTitle={setEditTitle}
                setEditingId={setEditingId}
                projects={projects}
                onSelect={() => handleSelect(conversation.id)}
                onRename={() => startRename(conversation)}
                onDelete={() => onDelete(conversation.id)}
                submitRename={submitRename}
                onMoveConversation={onMoveConversation}
              />
            ))}
          </ul>
        </div>

        <div className="border-t border-[var(--chat-border-subtle)] p-3">
          <div className="mb-3 flex justify-center">
            <ThemeToggle />
          </div>
          {isGuest ? (
            <div className="space-y-2">
              <p className="px-1 text-[11px] uppercase tracking-wide text-[var(--chat-text-muted)]">
                Guest mode
              </p>
              <Link
                to="/login"
                state={{ from: '/' }}
                className="btn-accent flex w-full items-center justify-center rounded-xl py-2.5 text-center text-sm font-medium text-white transition"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="flex w-full items-center justify-center rounded-xl border border-[var(--chat-border)] py-2.5 text-center text-sm text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] hover:text-white"
              >
                Create account
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <Link
                to="/account"
                className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[var(--chat-surface-elevated)]"
                title="Open profile"
              >
                <div className="bg-brand-round flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--chat-text)]">{user?.name}</p>
                  <p className="truncate text-xs text-[var(--chat-text-muted)]">{user?.email}</p>
                </div>
              </Link>
              <Link
                to="/account?tab=subscription"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--chat-border)] py-2 text-xs font-medium text-[var(--chat-text-muted)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_40%,transparent)] hover:text-[var(--chat-accent)]"
              >
                Subscription & invoices
              </Link>
              {shouldShowSubscribePlanButton(usage) && (
                <Link
                  to="/plans"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--chat-border)] py-2 text-xs font-medium text-[var(--chat-text-muted)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_40%,transparent)] hover:text-[var(--chat-accent)]"
                >
                  Subscribe plan
                </Link>
              )}
              {shouldShowUpgradeButton(usage) && (
                <Link
                  to="/plans"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--chat-border)] py-2 text-xs font-medium text-[var(--chat-text-muted)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_40%,transparent)] hover:text-[var(--chat-accent)]"
                >
                  Upgrade plan
                </Link>
              )}
              {user?.is_admin && (
                <Link
                  to="/admin"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[color-mix(in_srgb,var(--chat-accent-strong)_35%,transparent)] py-2 text-xs font-medium text-[var(--chat-accent-soft-text)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_50%,transparent)] hover:bg-[var(--chat-accent-surface)]"
                >
                  Admin panel
                </Link>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="w-full rounded-xl py-2 text-sm text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] hover:text-white"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}

function ConversationListItem({
  conversation,
  activeId,
  editingId,
  editTitle,
  setEditTitle,
  setEditingId,
  projects,
  nested = false,
  onSelect,
  onRename,
  onDelete,
  submitRename,
  onMoveConversation,
}) {
  if (editingId === conversation.id) {
    return (
      <li>
        <div className="rounded-xl bg-[var(--chat-surface-elevated)] p-2">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitRename(conversation.id)
              if (e.key === 'Escape') setEditingId(null)
            }}
            className="mb-2 w-full rounded-lg border border-[var(--chat-border)] bg-[var(--chat-bg)] px-2 py-1.5 text-sm text-white outline-none focus:border-[var(--chat-accent-strong)]"
            autoFocus
          />
          <RemoteSaveCancel
            onSave={() => submitRename(conversation.id)}
            onCancel={() => setEditingId(null)}
          />
        </div>
      </li>
    )
  }

  return (
    <li>
      <ConversationRow
        active={conversation.id === activeId}
        conversation={conversation}
        nested={nested}
        projects={projects}
        onSelect={onSelect}
        onRename={onRename}
        onDelete={onDelete}
        onMoveToProject={
          onMoveConversation
            ? (projectId) => onMoveConversation(conversation.id, projectId)
            : undefined
        }
      />
    </li>
  )
}

function ProjectRow({ project, active, expanded, onToggle, onOpen, onNewChat, onDelete }) {
  return (
    <div
      className={`group flex items-center gap-0.5 rounded-xl px-1 py-1 transition-colors ${
        active
          ? 'bg-[var(--chat-surface-elevated)] text-[var(--chat-text)]'
          : 'text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]/70 hover:text-[var(--chat-text)]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="rounded-lg p-1.5 text-[var(--chat-text-muted)] hover:text-[var(--chat-text)]"
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse project' : 'Expand project'}
      >
        <ChevronIcon className={`h-3.5 w-3.5 transition ${expanded ? 'rotate-90' : ''}`} />
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left text-sm"
      >
        <FolderIcon className="h-4 w-4 shrink-0 text-[var(--chat-accent)] opacity-80" />
        <span className="truncate font-medium">{project.name}</span>
      </button>
      <div className="flex shrink-0 gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
        <IconButton label="New chat in project" onClick={onNewChat}>
          <PlusIcon className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton label="Delete project" onClick={onDelete} danger>
          <TrashIcon className="h-3.5 w-3.5" />
        </IconButton>
      </div>
    </div>
  )
}

function ChevronIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}

function SectionLabel({ label }) {
  return (
    <div className="flex items-center gap-2 px-4 pb-1 pt-0">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--chat-text-muted)]">
        {label}
      </span>
    </div>
  )
}

function NavItem({ to, active, icon: Icon, label, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={() => onNavigate?.()}
      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
        active
          ? 'bg-[var(--chat-surface-elevated)] text-[var(--chat-text)]'
          : 'text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]/70 hover:text-[var(--chat-text)]'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-80" />
      {label}
    </Link>
  )
}

function ImageNavIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
      />
    </svg>
  )
}

function PlusIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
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

function CloseIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function RemoteSaveCancel({ onSave, onCancel }) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={onSave}
        className="btn-accent flex-1 rounded-lg py-1.5 text-xs font-medium text-white"
      >
        Save
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 rounded-lg bg-zinc-700 py-1.5 text-xs text-zinc-200"
      >
        Cancel
      </button>
    </div>
  )
}

function ConversationRow({
  active,
  conversation,
  nested = false,
  projects = [],
  onSelect,
  onRename,
  onDelete,
  onMoveToProject,
}) {
  return (
    <div
      className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors ${
        active
          ? 'bg-[var(--chat-surface-elevated)] text-[var(--chat-text)]'
          : 'text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]/70 hover:text-[var(--chat-text)]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-start gap-2 py-1 text-left text-sm"
      >
        <ChatBubbleIcon className={`${nested ? '' : 'mt-0.5'} h-4 w-4 shrink-0 opacity-60`} />
        <span className="line-clamp-2 leading-snug">{conversation.title}</span>
      </button>
      <ConversationActions
        projects={projects}
        currentProjectId={conversation.project_id}
        onRename={onRename}
        onDelete={onDelete}
        onMoveToProject={onMoveToProject}
      />
    </div>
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

function ConversationActions({
  onRename,
  onDelete,
  onMoveToProject,
  projects = [],
  currentProjectId,
}) {
  return (
    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
      {onMoveToProject && projects.length > 0 && (
        <select
          title="Move to project"
          className="max-w-[4.5rem] rounded-lg border-0 bg-[var(--chat-bg)] py-1 pl-1 pr-0 text-[10px] text-[var(--chat-text-muted)] outline-none"
          value={currentProjectId ?? ''}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            e.stopPropagation()
            const raw = e.target.value
            onMoveToProject(raw === '' ? null : Number(raw))
          }}
        >
          <option value="">Chats</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}
      <IconButton label="Rename" onClick={onRename}>
        <EditIcon className="h-3.5 w-3.5" />
      </IconButton>
      <IconButton label="Delete" onClick={onDelete} danger>
        <TrashIcon className="h-3.5 w-3.5" />
      </IconButton>
    </div>
  )
}

function IconButton({ label, onClick, children, danger }) {
  return (
    <button
      type="button"
      title={label}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={`rounded-lg p-1.5 transition ${
        danger
          ? 'text-red-400 hover:bg-red-500/10'
          : 'text-[var(--chat-text-muted)] hover:bg-zinc-700/80 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

function EditIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-3.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
      />
    </svg>
  )
}

function TrashIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    </svg>
  )
}