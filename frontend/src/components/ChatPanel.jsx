import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BrandLockup, BrandMark } from './BrandLogo'
import ProjectHome from './ProjectHome'
import {
  shouldShowSubscribePlanButton,
  shouldShowUpgradeButton,
} from '../utils/billingCta'
import { resolveMessageMode } from '../utils/imageCreationIntent'

const SUGGESTIONS = [
  'Explain quantum computing in simple terms',
  'Help me write a professional email',
  'Give me 5 creative dinner ideas',
  'Debug this code step by step',
]

export default function ChatPanel({
  messages,
  loading,
  sending,
  error,
  onSend,
  conversationTitle,
  usage,
  onUpgradeClick,
  guestMode,
  mode,
  onModeChange,
  onOpenSidebar,
  onEditMessage,
  activeProject,
  projectChats,
  projectView,
  savingProject,
  onSaveProject,
  onSelectProjectChat,
  onNewChatInProject,
}) {
  const [input, setInput] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [attachmentPreview, setAttachmentPreview] = useState(null)
  const bottomRef = useRef(null)
  const fileInputRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    if (usage?.allows_image === false && mode === 'image') {
      onModeChange?.('chat')
    }
  }, [usage?.allows_image, mode, onModeChange])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [input])

  const clearAttachment = () => {
    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview)
    }
    setAttachment(null)
    setAttachmentPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview)
    }

    setAttachment(file)
    if (file.type.startsWith('image/')) {
      setAttachmentPreview(URL.createObjectURL(file))
    } else {
      setAttachmentPreview(null)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const text = input.trim()
    if ((!text && !attachment) || sending) return
    if (!guestMode) {
      setInput('')
    }
    const allowsImage = usage?.allows_image === true
    const sendMode = resolveMessageMode(text, mode, allowsImage)
    onSend(text, sendMode, attachment)
    clearAttachment()
  }

  const isImageMode = mode === 'image'
  const canSubmit = Boolean(input.trim() || attachment)
  const inputDisabled = !guestMode && (sending || usage?.credit_limit_reached)

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-[var(--chat-bg)]">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-[var(--chat-border-subtle)] bg-[var(--chat-bg)]/90 px-3 py-3 backdrop-blur-md md:px-5">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] hover:text-white md:hidden"
          aria-label="Open sidebar"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--chat-text)] md:text-base">
          {projectView && activeProject
            ? activeProject.name
            : conversationTitle || 'New conversation'}
        </h2>
        {usage && usage.prompts_limit != null && !usage.is_unlimited && (
          <UsagePill usage={usage} onUpgradeClick={onUpgradeClick} />
        )}
        {usage?.is_unlimited && (
          <span className="rounded-accent-soft hidden rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline">
            {usage.plan_name || 'Pro'} · Unlimited
          </span>
        )}
      </header>

      <div className="chat-scroll flex-1 overflow-y-auto">
        {loading && (
          <div className="flex justify-center py-16">
            <ThinkingDots label="Loading messages" />
          </div>
        )}

        {!loading && messages.length === 0 && projectView && activeProject && (
          <ProjectHome
            project={activeProject}
            chats={projectChats}
            saving={savingProject}
            onSaveProject={onSaveProject}
            onSelectChat={onSelectProjectChat}
            onNewChat={onNewChatInProject}
          />
        )}

        {!loading && messages.length === 0 && !projectView && (
          <EmptyState
            guestMode={guestMode}
            isImageMode={isImageMode}
            onPickSuggestion={setInput}
          />
        )}

        {messages.length > 0 && (
          <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6">
            {messages.map((message) => (
              <MessageRow
                key={message.id}
                message={message}
                guestMode={guestMode}
                sending={sending}
                onEditMessage={onEditMessage}
              />
            ))}

            {sending && (
              <div className="animate-message-in flex gap-4 py-4">
                <AssistantAvatar />
                <div className="flex min-h-[2.5rem] items-center pt-1">
                  <ThinkingDots label={isImageMode ? 'Generating image' : 'Thinking'} />
                </div>
              </div>
            )}

            <div ref={bottomRef} className="h-2" />
          </div>
        )}
      </div>

      <footer className="shrink-0 px-3 pb-4 pt-2 md:px-6 md:pb-6">
        {error && (
          <div className="mx-auto mb-2 max-w-3xl rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
            <ModeToggle
              mode={mode}
              onChange={onModeChange}
              disabled={sending}
              allowsImage={!guestMode && usage?.allows_image === true}
            />
            {usage?.credit_limit_reached && shouldShowSubscribePlanButton(usage) && (
              <button
                type="button"
                onClick={onUpgradeClick}
                className="text-xs font-medium text-amber-400 hover:text-amber-300"
              >
                Subscribe plan to continue →
              </button>
            )}
            {usage?.credit_limit_reached && shouldShowUpgradeButton(usage) && (
              <button
                type="button"
                onClick={onUpgradeClick}
                className="text-xs font-medium text-amber-400 hover:text-amber-300"
              >
                Upgrade to continue →
              </button>
            )}
          </div>

          {attachment && (
            <AttachmentChip
              attachment={attachment}
              preview={attachmentPreview}
              onClear={clearAttachment}
            />
          )}

          <div className="flex items-end gap-1 rounded-[1.75rem] border border-[var(--chat-border)] bg-[var(--chat-surface-elevated)] p-2 shadow-[var(--composer-shadow)] transition focus-within:border-[color-mix(in_srgb,var(--chat-accent-strong)_40%,transparent)]">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              disabled={inputDisabled}
              onClick={() => fileInputRef.current?.click()}
              className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--chat-text-muted)] transition hover:bg-zinc-700/60 hover:text-white disabled:opacity-40"
              title="Attach file"
              aria-label="Attach file"
            >
              <PaperclipIcon className="h-5 w-5" />
            </button>
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
              placeholder={
                isImageMode ? 'Describe the image you want…' : 'Send a message…'
              }
              disabled={inputDisabled}
              className="max-h-[200px] min-h-[2.25rem] flex-1 resize-none bg-transparent py-2 pl-1 pr-2 text-[0.9375rem] leading-relaxed text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={inputDisabled || !canSubmit}
              className="rounded-accent-solid mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition"
              aria-label={isImageMode ? 'Create image' : 'Send message'}
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 px-2 text-center text-[10px] text-[var(--chat-text-muted)]">
            AI responses can be inaccurate. Verify important information.
          </p>
        </form>
      </footer>
    </main>
  )
}

function UsagePill({ usage, onUpgradeClick }) {
  const showSubscribe = shouldShowSubscribePlanButton(usage)
  const showUpgrade = shouldShowUpgradeButton(usage)
  const ctaClass =
    'rounded-full bg-amber-500/15 px-2 py-0.5 font-medium text-amber-300 hover:bg-amber-500/25'

  return (
    <div className="flex items-center gap-2 text-[11px] text-[var(--chat-text-muted)]">
      <span className="hidden sm:inline">
        {usage.is_subscribed
          ? usage.prompts_count_scope === 'billing_period'
            ? 'This month'
            : 'Prompts'
          : 'Free'}
        : {usage.prompts_used}/{usage.prompts_limit}
      </span>
      {showSubscribe ? (
        <button type="button" onClick={onUpgradeClick} className={ctaClass}>
          Subscribe plan
        </button>
      ) : showUpgrade ? (
        <button type="button" onClick={onUpgradeClick} className={ctaClass}>
          Upgrade
        </button>
      ) : (
        <span className="inline-flex h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800 sm:hidden">
          <span
            className="h-full rounded-full bg-[var(--chat-accent-strong)]"
            style={{
              width: `${Math.min(100, (usage.prompts_used / usage.prompts_limit) * 100)}%`,
            }}
          />
        </span>
      )}
    </div>
  )
}

function EmptyState({ guestMode, isImageMode, onPickSuggestion }) {
  return (
    <div className="mx-auto flex min-h-[min(70vh,32rem)] max-w-2xl flex-col items-center justify-center px-6 py-12 text-center">
      <BrandLockup size="lg" layout="stacked" className="mb-8" />
      <h3 className="text-2xl font-semibold tracking-tight text-[var(--chat-text)]">
        How can I help you today?
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--chat-text-muted)]">
        {guestMode
          ? 'Try the composer below — you’ll be asked to sign in when you send.'
          : 'Ask for explanations, drafts, code, brainstorming, or image ideas.'}
      </p>
      {!isImageMode && (
        <div className="mt-10 grid w-full gap-2 sm:grid-cols-2">
          {SUGGESTIONS.map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => onPickSuggestion(text)}
              className="rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] px-4 py-3.5 text-left text-sm text-[var(--chat-text-muted)] transition hover:border-[color-mix(in_srgb,var(--chat-accent-strong)_35%,transparent)] hover:bg-[var(--chat-surface-elevated)] hover:text-[var(--chat-text)]"
            >
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AttachmentChip({ attachment, preview, onClear }) {
  return (
    <div className="mb-2 flex items-center gap-3 rounded-xl border border-[var(--chat-border)] bg-[var(--chat-surface)] px-3 py-2 text-xs text-[var(--chat-text-muted)]">
      {preview ? (
        <img src={preview} alt="" className="h-9 w-9 rounded-lg object-cover" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-800">
          <PaperclipIcon className="h-4 w-4" />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
      <button
        type="button"
        onClick={onClear}
        className="rounded-lg p-1 hover:bg-zinc-700 hover:text-white"
        aria-label="Remove attachment"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  )
}

function ModeToggle({ mode, onChange, disabled, allowsImage }) {
  const options = [{ id: 'chat', label: 'Chat' }]
  if (allowsImage) {
    options.push({ id: 'image', label: 'Create image' })
  }

  return (
    <div className="inline-flex rounded-full border border-[var(--chat-border)] bg-[var(--chat-surface)] p-0.5 text-[11px]">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          disabled={disabled}
          onClick={() => onChange?.(opt.id)}
          className={`rounded-full px-3 py-1 font-medium transition disabled:opacity-50 ${
            mode === opt.id
              ? 'rounded-accent-solid shadow-sm'
              : 'text-[var(--chat-text-muted)] hover:text-[var(--chat-text)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function MessageRow({ message, guestMode, sending, onEditMessage }) {
  const isUser = message.role === 'user'
  if (isUser) {
    return (
      <UserMessage
        message={message}
        guestMode={guestMode}
        sending={sending}
        onEditMessage={onEditMessage}
      />
    )
  }
  return <AssistantMessage message={message} />
}

function UserMessage({ message, guestMode, sending, onEditMessage }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const editRef = useRef(null)

  const textContent =
    message.content && message.content !== '[Attachment]'
      ? message.content
      : message.content === '[Attachment]' && !message.attachment_url
        ? message.content
        : null

  const canEdit =
    !guestMode &&
    Boolean(onEditMessage) &&
    Boolean(textContent) &&
    !message.attachment_url &&
    message.content_type !== 'image' &&
    !String(message.id).startsWith('temp-')

  useEffect(() => {
    if (editing) {
      editRef.current?.focus()
    }
  }, [editing])

  const startEdit = () => {
    if (!canEdit || sending) return
    setDraft(textContent)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setDraft('')
  }

  const saveEdit = () => {
    const next = draft.trim()
    if (!next || next === textContent || sending) {
      cancelEdit()
      return
    }
    setEditing(false)
    onEditMessage?.(message, next)
  }

  return (
    <div className="group animate-message-in flex justify-end gap-3 py-3">
      <div className="flex max-w-[min(85%,36rem)] flex-col items-end gap-1">
        <div className="rounded-[1.25rem] rounded-br-md bg-[var(--chat-surface-elevated)] px-4 py-3 text-[0.9375rem] leading-relaxed text-[var(--chat-text)] ring-1 ring-[var(--chat-border-subtle)]">
          {message.attachment_url && (
            <div className="mb-2">
              {message.attachment_mime?.startsWith('image/') ? (
                <img
                  src={message.attachment_url}
                  alt="Attached"
                  className="max-h-52 rounded-lg object-contain"
                />
              ) : (
                <a
                  href={message.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 underline"
                >
                  View attachment
                </a>
              )}
            </div>
          )}
          {editing ? (
            <textarea
              ref={editRef}
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  cancelEdit()
                }
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  saveEdit()
                }
              }}
              disabled={sending}
              className="w-full min-w-[12rem] resize-y bg-transparent text-[var(--chat-text)] outline-none"
            />
          ) : (
            textContent && <p className="whitespace-pre-wrap">{textContent}</p>
          )}
        </div>
        {canEdit && (
          <div
            className={`flex flex-wrap justify-end gap-1 ${editing ? 'opacity-100' : 'opacity-0 transition group-hover:opacity-100'}`}
          >
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={sending}
                  className="rounded-lg px-2 py-1 text-xs text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={sending || !draft.trim()}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--chat-accent)] hover:bg-[var(--chat-surface-elevated)] disabled:opacity-50"
                >
                  Save & resend
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startEdit}
                disabled={sending}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] hover:text-white disabled:opacity-50"
              >
                <EditIcon className="h-3.5 w-3.5" />
                Edit prompt
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AssistantMessage({ message }) {
  const isImage = message.content_type === 'image' && message.image_url
  const [copied, setCopied] = useState(false)

  const textContent =
    message.content && message.content !== '[Attachment]'
      ? message.content
      : message.content === '[Attachment]' && !message.attachment_url
        ? message.content
        : null

  const handleCopy = async () => {
    if (!textContent) return
    try {
      await navigator.clipboard.writeText(textContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="group animate-message-in flex gap-3 border-b border-[var(--chat-border-subtle)]/50 py-5 last:border-b-0">
      <AssistantAvatar />
      <div className="relative min-w-0 flex-1 pt-0.5">
        {isImage ? (
          <ImageMessageContent message={message} />
        ) : (
          <>
            {message.attachment_url && <AttachmentBlock message={message} />}
            {textContent && (
              <div className="chat-prose text-[var(--chat-text)]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{textContent}</ReactMarkdown>
              </div>
            )}
          </>
        )}
        {!isImage && textContent && (
          <div className="mt-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] hover:text-white"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function AssistantAvatar() {
  return <BrandMark size="sm" />
}

function ThinkingDots({ label }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-[var(--chat-accent)]">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--chat-accent)]"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </span>
      <span className="text-[var(--chat-text-muted)]">{label}…</span>
    </div>
  )
}

function ImageMessageContent({ message }) {
  return (
    <div className="space-y-2">
      <img
        src={message.image_url}
        alt={message.content || 'Generated image'}
        className="max-h-[28rem] w-full rounded-xl object-contain ring-1 ring-[var(--chat-border)]"
      />
      {message.content && message.content !== '[Attachment]' && (
        <p className="text-xs text-[var(--chat-text-muted)]">{message.content}</p>
      )}
    </div>
  )
}

function AttachmentBlock({ message }) {
  return (
    <div className="mb-3">
      {message.attachment_mime?.startsWith('image/') ? (
        <img
          src={message.attachment_url}
          alt="Attached"
          className="max-h-48 rounded-lg object-contain ring-1 ring-[var(--chat-border)]"
        />
      ) : (
        <a
          href={message.attachment_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 underline hover:text-violet-300"
        >
          View attachment
        </a>
      )}
    </div>
  )
}

function MenuIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function PaperclipIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32a2.25 2.25 0 11-3.182-3.182L13.473 7.286"
      />
    </svg>
  )
}

function SendIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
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

function CopyIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.849-1.547 1.26-2.666 1.26h-3c-1.12 0-2.312-.411-2.666-1.26m0 0a2.25 2.25 0 00-2.115-1.47M6.75 15.75v1.5a2.25 2.25 0 002.25 2.25h6a2.25 2.25 0 002.25-2.25v-1.5m-9 0V9.75a2.25 2.25 0 012.25-2.25h6a2.25 2.25 0 012.25 2.25v6"
      />
    </svg>
  )
}

function EditIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
      />
    </svg>
  )
}