import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import CreditLimitModal from '../components/CreditLimitModal'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'

const TABS = [
  { id: 'trending', label: 'Trending' },
  { id: 'templates', label: 'Templates' },
  { id: 'mine', label: 'My images' },
]

const ASPECT_RATIOS = [
  { id: 'auto', label: 'Auto' },
  { id: '1:1', label: '1:1' },
  { id: '16:9', label: '16:9' },
  { id: '9:16', label: '9:16' },
  { id: '4:3', label: '4:3' },
  { id: '3:4', label: '3:4' },
]

const RECENT_PHOTOS_KEY = 'aichat-image-recent-photos'
const RECENT_PHOTOS_MAX = 4

function loadRecentPhotos() {
  try {
    const raw = localStorage.getItem(RECENT_PHOTOS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.slice(0, RECENT_PHOTOS_MAX) : []
  } catch {
    return []
  }
}

function persistRecentPhotos(photos) {
  try {
    localStorage.setItem(RECENT_PHOTOS_KEY, JSON.stringify(photos.slice(0, RECENT_PHOTOS_MAX)))
  } catch {
    /* quota */
  }
}

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function dataUrlToFile(dataUrl, name = 'photo.jpg') {
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  return new File([blob], name, { type: blob.type || 'image/jpeg' })
}

export default function ImagesPage() {
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [conversations, setConversations] = useState([])
  const [projects, setProjects] = useState([])
  const [usage, setUsage] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tab, setTab] = useState('trending')
  const [trending, setTrending] = useState([])
  const [templates, setTemplates] = useState([])
  const [myImages, setMyImages] = useState([])
  const [loadingIdeas, setLoadingIdeas] = useState(true)
  const [loadingMine, setLoadingMine] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [think, setThink] = useState(false)
  const [attachment, setAttachment] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [creditModalOpen, setCreditModalOpen] = useState(false)
  const [preview, setPreview] = useState(null)
  const [templateModal, setTemplateModal] = useState(null)
  const [templateAspect, setTemplateAspect] = useState('auto')
  const [templateAttachment, setTemplateAttachment] = useState(null)
  const [templateExpanded, setTemplateExpanded] = useState(false)
  const [recentPhotos, setRecentPhotos] = useState(() => loadRecentPhotos())
  const fileRef = useRef(null)
  const templateFileRef = useRef(null)

  const redirectToLogin = () => navigate('/login', { state: { from: '/images' } })

  const loadSidebarData = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const [convRes, projRes, usageRes] = await Promise.all([
        api.get('/conversations'),
        api.get('/projects'),
        api.get('/usage'),
      ])
      setConversations(convRes.data.conversations)
      setProjects(projRes.data.projects)
      setUsage(usageRes.data.usage)
    } catch {
      /* sidebar optional */
    }
  }, [isAuthenticated])

  const loadIdeas = useCallback(async () => {
    setLoadingIdeas(true)
    try {
      const res = await api.get('/images/ideas')
      setTrending(res.data.trending ?? [])
      setTemplates(res.data.templates ?? [])
    } catch {
      setError('Could not load image ideas.')
    } finally {
      setLoadingIdeas(false)
    }
  }, [])

  const loadMine = useCallback(async () => {
    if (!isAuthenticated) {
      setMyImages([])
      return
    }
    setLoadingMine(true)
    try {
      const res = await api.get('/images/mine')
      setMyImages(res.data.images ?? [])
    } catch {
      setError('Could not load your images.')
    } finally {
      setLoadingMine(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (authLoading) return
    loadIdeas()
    loadSidebarData()
  }, [authLoading, loadIdeas, loadSidebarData])

  useEffect(() => {
    if (tab === 'mine') {
      loadMine()
    }
  }, [tab, loadMine])

  const gridItems =
    tab === 'trending' ? trending : tab === 'templates' ? templates : myImages

  const canGenerateImages = isAuthenticated && usage?.allows_image === true

  const openTemplate = (item) => {
    setTemplateModal(item)
    setTemplateAspect('auto')
    setTemplateAttachment(null)
    setTemplateExpanded(false)
  }

  const closeTemplate = () => {
    setTemplateModal(null)
    setTemplateAttachment(null)
    setTemplateExpanded(false)
    if (templateFileRef.current) templateFileRef.current.value = ''
  }

  const addRecentPhoto = async (file) => {
    try {
      const dataUrl = await fileToDataUrl(file)
      if (typeof dataUrl !== 'string' || dataUrl.length > 900_000) return
      const entry = { id: `${Date.now()}`, name: file.name, dataUrl }
      setRecentPhotos((prev) => {
        const next = [entry, ...prev.filter((p) => p.dataUrl !== dataUrl)].slice(0, RECENT_PHOTOS_MAX)
        persistRecentPhotos(next)
        return next
      })
    } catch {
      /* ignore */
    }
  }

  const handleTemplateFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Only image files are supported as references.')
      return
    }
    setTemplateAttachment(file)
    setError('')
    addRecentPhoto(file)
  }

  const selectRecentPhoto = async (entry) => {
    try {
      const file = await dataUrlToFile(entry.dataUrl, entry.name || 'photo.jpg')
      setTemplateAttachment(file)
    } catch {
      setError('Could not use that saved photo.')
    }
  }

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Only image files are supported as references.')
      return
    }
    setAttachment(file)
    setError('')
  }

  const runGenerate = async ({ promptText, file, aspectRatio, thinkMode, onSuccess }) => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    if (usage?.credit_limit_reached) {
      setCreditModalOpen(true)
      return
    }

    if (!usage?.allows_image) {
      setError('Image generation is available on Pro and Team plans only.')
      return
    }

    setGenerating(true)
    setError('')

    try {
      const form = new FormData()
      form.append('prompt', promptText)
      form.append('think', thinkMode ? '1' : '0')
      form.append('aspect_ratio', aspectRatio || 'auto')
      if (file) {
        form.append('attachment', file)
      }

      const res = await api.post('/images/generate', form)
      const created = res.data.image
      setMyImages((prev) => [created, ...prev])
      if (res.data.usage) setUsage(res.data.usage)
      setTab('mine')
      setPreview(created)
      onSuccess?.(created)
    } catch (err) {
      if (err.response?.status === 402 || err.response?.data?.code === 'credit_limit_reached') {
        if (err.response?.data?.usage) setUsage(err.response.data.usage)
        setCreditModalOpen(true)
        setError('')
      } else if (err.response?.status === 403 || err.response?.data?.code === 'image_not_allowed') {
        if (err.response?.data?.usage) setUsage(err.response.data.usage)
        setError(err.response?.data?.message || 'Image generation is available on Pro and Team plans only.')
      } else {
        setError(err.response?.data?.message || 'Failed to generate image.')
      }
    } finally {
      setGenerating(false)
    }
  }

  const handleGenerateFromTemplate = async () => {
    if (!templateModal) return

    const text = (templateModal.prompt ?? '').trim()
    if (!text) return

    const needsPhoto = templateModal.requires_photo === true
    if (needsPhoto && !templateAttachment) {
      templateFileRef.current?.click()
      return
    }

    await runGenerate({
      promptText: text,
      file: templateAttachment,
      aspectRatio: templateAspect,
      thinkMode: false,
      onSuccess: () => {
        closeTemplate()
        setPrompt('')
        setAttachment(null)
        if (fileRef.current) fileRef.current.value = ''
      },
    })
  }

  const handleGenerate = async () => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    const text = prompt.trim()
    if (!text && !attachment) return

    await runGenerate({
      promptText: text || 'Create an image inspired by the attached reference.',
      file: attachment,
      aspectRatio: 'auto',
      thinkMode: think,
      onSuccess: () => {
        setPrompt('')
        setAttachment(null)
        if (fileRef.current) fileRef.current.value = ''
      },
    })
  }

  return (
    <div className="flex h-full min-h-screen bg-[var(--chat-bg)]">
      <Sidebar
        projects={projects}
        conversations={conversations}
        activeId={null}
        activeProjectId={null}
        onSelect={(id) => navigate('/', { state: { conversationId: id } })}
        onSelectProject={() => navigate('/')}
        onNewChat={() => navigate('/')}
        onNewChatInProject={() => navigate('/')}
        onNewProject={() => navigate('/')}
        onDeleteProject={() => {}}
        onMoveConversation={() => {}}
        onRename={() => {}}
        onDelete={() => {}}
        user={user}
        usage={usage}
        onLogout={logout}
        isGuest={!isAuthenticated}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeNav="images"
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--chat-border-subtle)] bg-[var(--chat-bg)]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 md:px-8">
            <button
              type="button"
              className="rounded-lg p-2 text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--chat-text)] md:text-3xl">
              Images
            </h1>
          </div>

          <div className="mx-auto flex max-w-6xl gap-2 px-4 pb-4 md:px-8">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  tab === t.id
                    ? 'bg-[var(--chat-text)] text-[var(--chat-bg)]'
                    : 'bg-[var(--chat-surface-elevated)] text-[var(--chat-text-muted)] hover:text-[var(--chat-text)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </header>

        <main className="chat-scroll flex-1 overflow-y-auto pb-44">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
            {error && (
              <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </p>
            )}

            {tab === 'mine' && !isAuthenticated && (
              <div className="space-y-3 py-16 text-center">
                <p className="text-[var(--chat-text-muted)]">Sign in to see and save your generated images.</p>
                <Link to="/login" state={{ from: '/images' }} className="btn-accent inline-flex rounded-xl px-5 py-2.5 text-sm">
                  Sign in
                </Link>
              </div>
            )}

            {(tab !== 'mine' || isAuthenticated) && (
              <>
                {(loadingIdeas && tab !== 'mine') || (loadingMine && tab === 'mine') ? (
                  <p className="py-20 text-center text-sm text-[var(--chat-text-muted)]">Loading…</p>
                ) : gridItems.length === 0 ? (
                  <p className="py-20 text-center text-sm text-[var(--chat-text-muted)]">
                    {tab === 'mine' ? 'No images yet — describe one below.' : 'Nothing to show.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {gridItems.map((item) => (
                      <ImageCard
                        key={item.id}
                        item={item}
                        tab={tab}
                        onOpenTemplate={openTemplate}
                        onOpen={() => setPreview(item)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-6">
          <div
            className="pointer-events-auto w-full max-w-3xl rounded-3xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-3 shadow-[var(--composer-shadow)]"
          >
            {isAuthenticated && usage && !usage.allows_image && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color-mix(in_srgb,var(--chat-accent-strong)_35%,transparent)] bg-[var(--chat-accent-surface)] px-3 py-2 text-sm text-[var(--chat-accent-soft-text)]">
                <span>Images are included with Pro and Team only.</span>
                <Link to="/plans" className="btn-accent shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-white">
                  Upgrade
                </Link>
              </div>
            )}
            {attachment && (
              <div className="mb-2 flex items-center gap-2 px-1 text-xs text-[var(--chat-text-muted)]">
                <span className="truncate">Reference: {attachment.name}</span>
                <button
                  type="button"
                  className="text-red-400 hover:underline"
                  onClick={() => {
                    setAttachment(null)
                    if (fileRef.current) fileRef.current.value = ''
                  }}
                >
                  Remove
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <button
                type="button"
                className="shrink-0 rounded-full p-2.5 text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]"
                onClick={() => fileRef.current?.click()}
                aria-label="Attach reference image"
              >
                <PlusIcon className="h-5 w-5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={1}
                placeholder={
                  canGenerateImages
                    ? 'Describe a new image'
                    : isAuthenticated
                      ? 'Upgrade to Pro or Team to generate images'
                      : 'Sign in with Pro or Team to generate images'
                }
                disabled={!canGenerateImages}
                className="max-h-32 min-h-[2.75rem] flex-1 resize-none bg-transparent py-2 text-sm text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-text-muted)] disabled:opacity-60"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleGenerate()
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setThink((v) => !v)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  think
                    ? 'border-[var(--chat-accent-strong)] bg-[var(--chat-accent-surface)] text-[var(--chat-accent-soft-text)]'
                    : 'border-[var(--chat-border)] text-[var(--chat-text-muted)]'
                }`}
                title="Enhance prompt with Gemini before generating"
              >
                Think
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={!canGenerateImages || generating || (!prompt.trim() && !attachment)}
                className="btn-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
                aria-label="Generate image"
              >
                {generating ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <WaveIcon className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-2 px-1 text-[10px] text-[var(--chat-text-muted)]">
              Images are created with Gemini{think ? ' (Think mode refines your prompt first)' : ''}.
            </p>
          </div>
        </div>

        {preview && (
          <ImagePreviewModal item={preview} onClose={() => setPreview(null)} onUsePrompt={setPrompt} />
        )}

        {templateModal && (
          <TrendingTemplateModal
            item={templateModal}
            aspect={templateAspect}
            onAspectChange={setTemplateAspect}
            attachment={templateAttachment}
            recentPhotos={recentPhotos}
            expanded={templateExpanded}
            onToggleExpanded={() => setTemplateExpanded((v) => !v)}
            onClose={closeTemplate}
            onPickFile={() => templateFileRef.current?.click()}
            onFile={(file) => handleTemplateFile(file)}
            onSelectRecent={selectRecentPhoto}
            onGenerate={handleGenerateFromTemplate}
            generating={generating}
            canGenerate={canGenerateImages}
            isAuthenticated={isAuthenticated}
            fileInputRef={templateFileRef}
          />
        )}
      </div>

      <CreditLimitModal open={creditModalOpen} usage={usage} onClose={() => setCreditModalOpen(false)} />
    </div>
  )
}

function ImageCard({ item, tab, onOpenTemplate, onOpen }) {
  const src = item.image_url ?? item.preview
  const title = item.title ?? 'Image'

  return (
    <button
      type="button"
      onClick={() => (tab === 'mine' ? onOpen() : onOpenTemplate(item))}
      className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[var(--chat-surface-elevated)] text-left shadow-sm transition hover:scale-[1.02] hover:shadow-[var(--chat-card-shadow)]"
    >
      <img
        src={src}
        alt={title}
        className="h-full w-full object-cover transition duration-300 group-hover:brightness-105"
        loading="lazy"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 py-3">
        <p className="text-sm font-medium text-white">{title}</p>
      </div>
    </button>
  )
}

function TrendingTemplateModal({
  item,
  aspect,
  onAspectChange,
  attachment,
  recentPhotos,
  expanded,
  onToggleExpanded,
  onClose,
  onPickFile,
  onFile,
  onSelectRecent,
  onGenerate,
  generating,
  canGenerate,
  isAuthenticated,
  fileInputRef,
}) {
  const description = item.description || item.prompt || ''
  const shortDesc = description.length > 140 && !expanded ? `${description.slice(0, 140).trim()}…` : description
  const needsPhoto = item.requires_photo === true
  const previewSrc = item.preview ?? item.image_url

  const [attachmentPreview, setAttachmentPreview] = useState(null)

  useEffect(() => {
    if (!attachment) {
      setAttachmentPreview(null)
      return undefined
    }
    const url = URL.createObjectURL(attachment)
    setAttachmentPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [attachment])

  const ctaLabel = (() => {
    if (!isAuthenticated) return 'Sign in to create'
    if (!canGenerate) return 'Upgrade to create'
    if (needsPhoto && !attachment) return 'Upload photo'
    return 'Create image'
  })()

  return (
    <>
      <button type="button" className="fixed inset-0 z-50 bg-black/60" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-modal-title"
        className="fixed inset-x-3 top-[6%] z-50 mx-auto flex max-h-[88vh] max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] shadow-2xl md:inset-x-auto md:flex-row"
      >
        <div className="relative min-h-[200px] shrink-0 bg-[var(--chat-surface-elevated)] md:w-[55%]">
          <img
            src={previewSrc}
            alt={item.title}
            className="h-full max-h-[40vh] w-full object-cover md:max-h-none md:min-h-[420px]"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="template-modal-title" className="text-lg font-semibold text-[var(--chat-text)]">
              {item.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]"
              aria-label="Close"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--chat-text-muted)]">
            {shortDesc}
            {description.length > 140 && (
              <button
                type="button"
                className="ml-1 text-[var(--chat-text)] underline decoration-[var(--chat-border)] hover:decoration-[var(--chat-text)]"
                onClick={onToggleExpanded}
              >
                {expanded ? 'See less' : 'See more'}
              </button>
            )}
          </p>

          <label className="mt-6 block text-xs font-medium text-[var(--chat-text-muted)]">Aspect ratio</label>
          <select
            value={aspect}
            onChange={(e) => onAspectChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--chat-border)] bg-[var(--chat-bg)] px-3 py-2.5 text-sm text-[var(--chat-text)] outline-none focus:border-[var(--chat-accent-strong)]"
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>

          {(needsPhoto || recentPhotos.length > 0) && (
            <div className="mt-6">
              <p className="text-xs font-medium text-[var(--chat-text-muted)]">Choose a photo</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onPickFile}
                  className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-[var(--chat-border)] bg-[var(--chat-surface-elevated)] text-[var(--chat-text-muted)] hover:border-[var(--chat-text-muted)]"
                  aria-label="Upload photo"
                >
                  <PlusIcon className="h-6 w-6" />
                </button>
                {recentPhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => onSelectRecent(photo)}
                    className="h-16 w-16 overflow-hidden rounded-xl border border-[var(--chat-border)] hover:border-[var(--chat-text-muted)]"
                  >
                    <img src={photo.dataUrl} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
                {attachmentPreview && (
                  <div
                    className="h-16 w-16 overflow-hidden rounded-xl border-2 border-[var(--chat-accent-strong)]"
                    title="Selected photo"
                  >
                    <img src={attachmentPreview} alt="Selected" className="h-full w-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0])
              if (e.target) e.target.value = ''
            }}
          />

          <div className="mt-auto pt-8">
            <button
              type="button"
              disabled={generating}
              onClick={onGenerate}
              className="w-full rounded-xl bg-[var(--chat-text)] py-3 text-sm font-medium text-[var(--chat-bg)] transition hover:opacity-90 disabled:opacity-40"
            >
              {generating ? 'Creating…' : ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function ImagePreviewModal({ item, onClose, onUsePrompt }) {
  return (
  <>
      <button type="button" className="fixed inset-0 z-50 bg-black/70" aria-label="Close preview" onClick={onClose} />
      <div className="fixed inset-x-4 top-[10%] z-50 mx-auto max-w-lg rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-4 shadow-2xl md:inset-x-auto">
        <img src={item.image_url} alt={item.title} className="max-h-[60vh] w-full rounded-xl object-contain" />
        {item.prompt && (
          <p className="mt-3 text-sm text-[var(--chat-text-muted)]">{item.prompt}</p>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-xl border border-[var(--chat-border)] py-2 text-sm text-[var(--chat-text)]"
            onClick={() => {
              onUsePrompt(item.prompt || '')
              onClose()
            }}
          >
            Reuse prompt
          </button>
          <a
            href={item.image_url}
            download
            target="_blank"
            rel="noreferrer"
            className="btn-accent flex-1 rounded-xl py-2 text-center text-sm text-white"
          >
            Download
          </a>
        </div>
      </div>
    </>
  )
}

function CloseIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function MenuIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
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

function WaveIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 10v4h2v-4H3zm4 0v4h2v-4H7zm4 0v4h2v-4h-2zm4 0v4h2v-4h-2zm4 0v4h2v-4h-2z" />
    </svg>
  )
}

function SpinnerIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3a9 9 0 100 18 9 9 0 000-18" strokeLinecap="round" opacity="0.25" />
      <path d="M12 3a9 9 0 019 9" strokeLinecap="round" />
    </svg>
  )
}