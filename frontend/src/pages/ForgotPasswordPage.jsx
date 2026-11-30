import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [resetUrl, setResetUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setResetUrl('')
    setSubmitting(true)
    try {
      const res = await api.post('/forgot-password', { email })
      setMessage(res.data.message)
      if (res.data.reset_url) {
        setResetUrl(res.data.reset_url)
      }
    } catch (err) {
      setError(
        err.response?.data?.errors?.email?.[0] ||
          err.response?.data?.message ||
          'Could not send reset link.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-full items-center justify-center bg-[var(--chat-bg)] px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-8"
        style={{ boxShadow: 'var(--chat-card-shadow)' }}
      >
        <BrandLockup size="lg" layout="stacked" showTagline className="mb-6" />
        <h1 className="text-lg font-semibold text-[var(--chat-text)]">Forgot password</h1>
        <p className="mt-1 text-sm text-[var(--chat-text-muted)]">
          Enter your email and we will send a reset link.
        </p>

        {message && (
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            {message}
          </div>
        )}
        {resetUrl && (
          <div className="mt-3 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-100">
            <p className="mb-1 font-medium">Local dev reset link:</p>
            <a href={resetUrl} className="break-all underline">
              {resetUrl}
            </a>
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-[var(--chat-text-muted)]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="chat-field"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-violet-600 py-2.5 font-medium text-white hover:bg-violet-500 disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--chat-text-muted)]">
          <Link to="/login" className="text-violet-400 hover:text-violet-300">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}