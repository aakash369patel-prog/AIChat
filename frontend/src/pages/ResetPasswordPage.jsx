import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''
  const emailFromQuery = searchParams.get('email') || ''

  const [email, setEmail] = useState(emailFromQuery)
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const missingToken = useMemo(() => !token, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })
      navigate('/login', { replace: true, state: { passwordReset: true } })
    } catch (err) {
      setError(
        err.response?.data?.errors?.email?.[0] ||
          err.response?.data?.message ||
          'Reset failed. Request a new link.',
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
        <h1 className="text-lg font-semibold text-[var(--chat-text)]">Set a new password</h1>

        {missingToken ? (
          <p className="mt-4 text-sm text-red-300">
            This reset link is invalid or incomplete. Use the link from your email or request a new
            one.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </div>
            )}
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
            <div>
              <label className="mb-1 block text-sm text-[var(--chat-text-muted)]">New password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="chat-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[var(--chat-text-muted)]">
                Confirm password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="chat-field"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-violet-600 py-2.5 font-medium text-white hover:bg-violet-500 disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Update password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[var(--chat-text-muted)]">
          <Link to="/forgot-password" className="text-violet-400 hover:text-violet-300">
            Request new link
          </Link>
          {' · '}
          <Link to="/login" className="text-violet-400 hover:text-violet-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}