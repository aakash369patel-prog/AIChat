import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

export default function AccountPage() {
  const { user, refreshUser } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setName(user?.name || '')
    setEmail(user?.email || '')
  }, [user])

  const save = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const body = { name, email }
      if (password) {
        body.password = password
        body.password_confirmation = passwordConfirmation
        body.current_password = currentPassword
      }
      await api.patch('/account', body)
      await refreshUser()
      setCurrentPassword('')
      setPassword('')
      setPasswordConfirmation('')
      setMessage('Account updated.')
    } catch (err) {
      const msg =
        err.response?.data?.errors?.current_password?.[0] ||
        err.response?.data?.message ||
        'Update failed.'
      setError(msg)
    }
  }

  return (
    <div className="relative min-h-full bg-[var(--chat-bg)] px-4 py-10 text-[var(--chat-text)]">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-lg">
        <BrandLockup size="md" showTagline className="mb-6" />
        <motionHeader />
        {message && (
          <div className="notice-accent mb-4 rounded-lg px-3 py-2 text-sm">{message}</div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        <form
          onSubmit={save}
          className="space-y-3 rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-6"
        >
          <Field label="Name" value={name} onChange={setName} />
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          <hr className="border-[var(--chat-border)]" />
          <p className="text-xs text-[var(--chat-text-muted)]">Change password (optional)</p>
          <Field
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <Field label="New password" type="password" value={password} onChange={setPassword} />
          <Field
            label="Confirm new password"
            type="password"
            value={passwordConfirmation}
            onChange={setPasswordConfirmation}
          />
          <button
            type="submit"
            className="btn-accent rounded-lg px-6 py-2.5 text-sm font-medium text-white"
          >
            Save account
          </button>
        </form>
      </div>
    </div>
  )
}

function motionHeader() {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Account settings</h1>
        <p className="mt-1 text-sm text-[var(--chat-text-muted)]">Update your profile and password.</p>
      </div>
      <Link
        to="/"
        className="rounded-lg border border-[var(--chat-border)] px-4 py-2 text-sm text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)]"
      >
        ← Back to chat
      </Link>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-[var(--chat-text-muted)]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="chat-field w-full"
      />
    </div>
  )
}