import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { apiErrorMessage } from '../api/errors'
import ChatPanel from '../components/ChatPanel'
import CreditLimitModal from '../components/CreditLimitModal'
import NewProjectModal from '../components/NewProjectModal'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'

export default function ChatDashboard() {
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const redirectToLogin = () => {
    navigate('/login', { state: { from: '/' } })
  }
  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [savingProject, setSavingProject] = useState(false)
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [usage, setUsage] = useState(null)
  const [creditModalOpen, setCreditModalOpen] = useState(false)
  const [chatMode, setChatMode] = useState('chat')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [newProjectOpen, setNewProjectOpen] = useState(false)
  const [newProjectBusy, setNewProjectBusy] = useState(false)
  const [newProjectError, setNewProjectError] = useState('')

  const activeConversation = conversations.find((c) => c.id === activeId)
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null
  const projectView = Boolean(activeProject && !activeId)
  const projectChats = activeProjectId
    ? conversations.filter((c) => c.project_id === activeProjectId)
    : []

  const loadUsage = useCallback(async () => {
    try {
      const res = await api.get('/usage')
      setUsage(res.data.usage)
      return res.data.usage
    } catch {
      return null
    }
  }, [])

  const loadProjects = useCallback(async () => {
    try {
      const res = await api.get('/projects')
      setProjects(res.data.projects)
    } catch {
      setError('Failed to load projects.')
    }
  }, [])

  const loadConversations = useCallback(async () => {
    setLoadingList(true)
    try {
      const res = await api.get('/conversations')
      setConversations(res.data.conversations)
    } catch {
      setError('Failed to load conversations.')
    } finally {
      setLoadingList(false)
    }
  }, [])

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([])
      return
    }
    setLoadingMessages(true)
    setError('')
    try {
      const res = await api.get(`/conversations/${conversationId}`)
      setMessages(res.data.conversation.messages)
    } catch {
      setError('Failed to load messages.')
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      setProjects([])
      setConversations([])
      setMessages([])
      setActiveId(null)
      setActiveProjectId(null)
      setUsage(null)
      setLoadingList(false)
      setError('')
      return
    }
    loadProjects()
    loadConversations()
    loadUsage()
  }, [loadProjects, loadConversations, loadUsage, isAuthenticated, authLoading])

  useEffect(() => {
    loadMessages(activeId)
  }, [activeId, loadMessages])

  const createConversation = async (projectId = null) => {
    const res = await api.post('/conversations', {
      project_id: projectId,
    })
    const created = res.data.conversation
    setConversations((prev) => [created, ...prev])
    setActiveId(created.id)
    if (projectId) {
      setActiveProjectId(projectId)
    }
    setMessages([])
    return created.id
  }

  const handleNewChat = async () => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }
    setActiveProjectId(null)
    setError('')
    try {
      await createConversation(null)
    } catch {
      setError('Could not create a new chat.')
    }
  }

  const handleNewChatInProject = async (projectId) => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }
    const id = projectId ?? activeProjectId
    if (!id) return
    setActiveProjectId(id)
    setError('')
    try {
      await createConversation(id)
    } catch {
      setError('Could not create a new chat.')
    }
  }

  const handleOpenNewProject = () => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }
    setNewProjectError('')
    setNewProjectOpen(true)
  }

  const handleCreateProject = async ({ folderName, description }) => {
    setNewProjectBusy(true)
    setNewProjectError('')
    try {
      const res = await api.post('/projects', {
        name: folderName,
        description: description || null,
      })
      const created = res.data.project
      setProjects((prev) => [created, ...prev])
      setActiveProjectId(created.id)
      setActiveId(null)
      setMessages([])
      setNewProjectOpen(false)
    } catch {
      setNewProjectError('Could not create project.')
    } finally {
      setNewProjectBusy(false)
    }
  }

  const handleSelectProject = (projectId) => {
    setActiveProjectId(projectId)
    setActiveId(null)
    setMessages([])
    setError('')
  }

  const handleSaveProject = async ({ name, description }) => {
    if (!activeProjectId) return
    setSavingProject(true)
    setError('')
    try {
      const res = await api.patch(`/projects/${activeProjectId}`, {
        name,
        description,
      })
      setProjects((prev) =>
        prev.map((p) => (p.id === activeProjectId ? res.data.project : p)),
      )
    } catch {
      setError('Could not update project.')
    } finally {
      setSavingProject(false)
    }
  }

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project? Chats will stay in your history.')) return
    try {
      await api.delete(`/projects/${projectId}`)
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
      setConversations((prev) =>
        prev.map((c) => (c.project_id === projectId ? { ...c, project_id: null } : c)),
      )
      if (activeProjectId === projectId) {
        setActiveProjectId(null)
        setActiveId(null)
        setMessages([])
      }
    } catch {
      setError('Could not delete project.')
    }
  }

  const handleMoveConversation = async (conversationId, projectId) => {
    try {
      const res = await api.patch(`/conversations/${conversationId}`, {
        project_id: projectId,
      })
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? res.data.conversation : c)),
      )
      if (activeId === conversationId) {
        setActiveProjectId(projectId)
      }
    } catch {
      setError('Could not move chat.')
    }
  }

  const handleSelect = (id) => {
    const conversation = conversations.find((c) => c.id === id)
    setActiveId(id)
    setActiveProjectId(conversation?.project_id ?? null)
    setError('')
  }

  const handleSelectProjectChat = (id) => {
    handleSelect(id)
  }

  const handleRename = async (id, title) => {
    try {
      const res = await api.patch(`/conversations/${id}`, { title })
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: res.data.conversation.title } : c)),
      )
    } catch {
      setError('Rename failed.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this conversation?')) return
    try {
      await api.delete(`/conversations/${id}`)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeId === id) {
        setActiveId(null)
        setMessages([])
      }
    } catch {
      setError('Delete failed.')
    }
  }

  const openCreditLimit = () => {
    setCreditModalOpen(true)
  }

  const handleSend = async (content, mode = 'chat', attachment = null) => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    let conversationId = activeId
    if (!conversationId && activeProjectId) {
      try {
        conversationId = await createConversation(activeProjectId)
      } catch {
        setError('Could not create a new chat.')
        return
      }
    }

    if (!conversationId) {
      setError('Create or select a conversation first.')
      return
    }

    if (usage?.credit_limit_reached) {
      openCreditLimit()
      return
    }

    if (mode === 'image' && usage?.allows_image === false) {
      setError('Image generation is available on Pro and Team plans only.')
      return
    }

    const text = content?.trim() || ''
    if (!text && !attachment) {
      return
    }

    setSending(true)
    setError('')
    const optimistic = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text || '[Attachment]',
      attachment_url: attachment?.type?.startsWith('image/')
        ? URL.createObjectURL(attachment)
        : null,
      attachment_mime: attachment?.type || null,
    }
    setMessages((prev) => [...prev, optimistic])

    try {
      const payload =
        attachment instanceof File
          ? (() => {
              const form = new FormData()
              form.append('mode', mode)
              form.append('content', text)
              form.append('attachment', attachment)
              return form
            })()
          : { content: text, mode }

      const res = await api.post(`/conversations/${conversationId}/messages`, payload)
      if (optimistic.attachment_url?.startsWith('blob:')) {
        URL.revokeObjectURL(optimistic.attachment_url)
      }
      setMessages((prev) => {
        const withoutOptimistic = prev.filter((m) => m.id !== optimistic.id)
        return [
          ...withoutOptimistic,
          res.data.user_message,
          res.data.assistant_message,
        ]
      })
      setConversations((prev) => {
        const updated = res.data.conversation
        const rest = prev.filter((c) => c.id !== updated.id)
        return [updated, ...rest]
      })
      if (res.data.usage) {
        setUsage(res.data.usage)
        if (res.data.usage.credit_limit_reached) {
          openCreditLimit()
        }
      } else {
        await loadUsage()
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id))
      if (optimistic.attachment_url?.startsWith('blob:')) {
        URL.revokeObjectURL(optimistic.attachment_url)
      }
      if (err.response?.status === 402 || err.response?.data?.code === 'credit_limit_reached') {
        if (err.response?.data?.usage) {
          setUsage(err.response.data.usage)
        }
        openCreditLimit()
        setError('')
      } else {
        setError(apiErrorMessage(err, 'Failed to send message.'))
      }
    } finally {
      setSending(false)
    }
  }

  const handleEditMessage = async (message, content) => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    if (!activeId) {
      return
    }

    if (usage?.credit_limit_reached) {
      openCreditLimit()
      return
    }

    setSending(true)
    setError('')

    setMessages((prev) => {
      const idx = prev.findIndex((m) => m.id === message.id)
      if (idx === -1) return prev
      const kept = prev.slice(0, idx + 1).map((m) => (m.id === message.id ? { ...m, content } : m))
      return [
        ...kept,
        { id: 'temp-assistant', role: 'assistant', content: '', content_type: 'text' },
      ]
    })

    try {
      const res = await api.patch(`/conversations/${activeId}/messages/${message.id}`, {
        content,
      })

      setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === res.data.user_message.id)
        const head =
          idx === -1
            ? prev.filter((m) => m.id !== 'temp-assistant')
            : prev.slice(0, idx).filter((m) => m.id !== 'temp-assistant')
        return [...head, res.data.user_message, res.data.assistant_message]
      })

      setConversations((prev) => {
        const updated = res.data.conversation
        const rest = prev.filter((c) => c.id !== updated.id)
        return [updated, ...rest]
      })

      if (res.data.usage) {
        setUsage(res.data.usage)
        if (res.data.usage.credit_limit_reached) {
          openCreditLimit()
        }
      } else {
        await loadUsage()
      }
    } catch (err) {
      await loadMessages(activeId)
      if (err.response?.status === 402 || err.response?.data?.code === 'credit_limit_reached') {
        if (err.response?.data?.usage) {
          setUsage(err.response.data.usage)
        }
        openCreditLimit()
        setError('')
      } else {
        setError(err.response?.data?.message || 'Failed to edit message.')
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-full min-h-screen bg-[var(--chat-bg)]">
      <Sidebar
        projects={loadingList ? [] : projects}
        conversations={loadingList ? [] : conversations}
        activeId={activeId}
        activeProjectId={activeProjectId}
        onSelect={handleSelect}
        onSelectProject={handleSelectProject}
        onNewChat={handleNewChat}
        onNewChatInProject={handleNewChatInProject}
        onNewProject={handleOpenNewProject}
        onDeleteProject={handleDeleteProject}
        onMoveConversation={handleMoveConversation}
        onRename={handleRename}
        onDelete={handleDelete}
        user={user}
        usage={usage}
        onLogout={logout}
        isGuest={!isAuthenticated}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeNav="chat"
      />
      <ChatPanel
        messages={messages}
        loading={loadingMessages}
        sending={sending}
        error={error}
        onSend={handleSend}
        conversationTitle={activeConversation?.title}
        usage={usage}
        onUpgradeClick={() =>
          isAuthenticated ? navigate('/plans') : redirectToLogin()
        }
        guestMode={!isAuthenticated}
        mode={chatMode}
        onModeChange={setChatMode}
        onOpenSidebar={() => setSidebarOpen(true)}
        onEditMessage={handleEditMessage}
        activeProject={activeProject}
        projectChats={projectChats}
        projectView={projectView}
        savingProject={savingProject}
        onSaveProject={handleSaveProject}
        onSelectProjectChat={handleSelectProjectChat}
        onNewChatInProject={() => handleNewChatInProject(activeProjectId)}
      />
      <CreditLimitModal
        open={creditModalOpen}
        usage={usage}
        onClose={() => setCreditModalOpen(false)}
      />
      <NewProjectModal
        open={newProjectOpen}
        busy={newProjectBusy}
        error={newProjectError}
        onClose={() => setNewProjectOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  )
}