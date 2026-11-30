import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import {
  downloadSubscriptionInvoicePdf,
  invoicePdfErrorMessageAsync,
} from '../utils/invoicePdf'

const TABS = [
  { id: 'account', label: 'Account' },
  { id: 'subscription', label: 'Subscription' },
]

export default function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab = TABS.some((t) => t.id === tabParam) ? tabParam : 'account'

  const setTab = (id) => {
    if (id === 'account') {
      searchParams.delete('tab')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ tab: id }, { replace: true })
    }
  }

  return (
    <div className="relative min-h-full bg-[var(--chat-bg)] px-4 py-10 text-[var(--chat-text)]">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-2xl">
        <BrandLockup size="md" className="mb-6" />
        <ProfileHeader />
        <nav className="mb-6 flex gap-1 rounded-xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? 'bg-[var(--chat-surface-elevated)] text-[var(--chat-text)] shadow-sm'
                  : 'text-[var(--chat-text-muted)] hover:text-[var(--chat-text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        {tab === 'account' ? <AccountTab /> : <SubscriptionTab />}
      </div>
    </div>
  )
}

function ProfileHeader() {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="mt-1 text-sm text-[var(--chat-text-muted)]">
          Manage your account and subscription.
        </p>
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

function AccountTab() {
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
    <>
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
    </>
  )
}

function SubscriptionTab() {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [invoiceOpening, setInvoiceOpening] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .get('/billing/subscription')
      .then((res) => {
        if (!cancelled) setSubscription(res.data.subscription ?? null)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Could not load subscription details.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const invoices = useMemo(() => {
    const recent = [...(subscription?.recent_invoices ?? [])]
    const latest = subscription?.latest_invoice
    if (
      latest &&
      !recent.some((inv) => inv.invoice_number === latest.invoice_number)
    ) {
      return [latest, ...recent]
    }
    return recent
  }, [subscription])

  const downloadInvoice = async (invoice) => {
    const key = invoice.id ?? invoice.invoice_number
    setInvoiceOpening(key)
    setError('')
    try {
      await downloadSubscriptionInvoicePdf(invoice)
    } catch (err) {
      setError(await invoicePdfErrorMessageAsync(err))
    } finally {
      setInvoiceOpening(null)
    }
  }

  const isSubscribed = Boolean(subscription?.is_subscribed ?? user?.is_subscribed)

  if (loading) {
    return <p className="text-sm text-[var(--chat-text-muted)]">Loading subscription…</p>
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-6">
        <h2 className="text-lg font-medium">Current plan</h2>
        {!isSubscribed ? (
          <div className="mt-3">
            <p className="text-sm text-[var(--chat-text-muted)]">
              You are on the free trial. Upgrade to unlock higher limits.
            </p>
            <Link
              to="/plans"
              className="btn-accent mt-4 inline-block rounded-lg px-4 py-2 text-sm font-medium text-white"
            >
              View plans
            </Link>
          </div>
        ) : (
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <Meta label="Status" value="Active" />
            <Meta
              label="Plan"
              value={subscription?.plan_name ?? user?.subscribed_plan ?? '—'}
            />
            <Meta
              label="Billing period"
              value={subscription?.billing_period ?? 'month'}
            />
            <Meta label="Started" value={formatDate(subscription?.subscribed_at)} />
            <Meta label="Period ends" value={formatDate(subscription?.expires_at)} />
            <Meta
              label="Invoices on file"
              value={String(subscription?.invoices_count ?? invoices.length)}
            />
          </dl>
        )}
      </div>

      {isSubscribed && (
        <div className="rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-6">
          <h2 className="text-lg font-medium">Your subscriptions &amp; invoices</h2>
          <p className="mt-1 text-xs text-[var(--chat-text-muted)]">
            Each row is a subscription payment. Use Download for the invoice PDF.
          </p>

          {invoices.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--chat-text-muted)]">No invoices yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--chat-border)] text-[var(--chat-text-muted)]">
                    <th className="pb-2 pr-3 font-medium">Invoice</th>
                    <th className="pb-2 pr-3 font-medium">Plan</th>
                    <th className="pb-2 pr-3 font-medium">Paid</th>
                    <th className="pb-2 pr-3 font-medium">Amount</th>
                    <th className="pb-2 font-medium">PDF</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => {
                    const key = inv.id ?? inv.invoice_number
                    const busy = invoiceOpening === key
                    return (
                      <tr
                        key={key}
                        className="border-b border-[var(--chat-border)]/60 last:border-0"
                      >
                        <td className="py-3 pr-3 font-mono text-xs">{inv.invoice_number}</td>
                        <td className="py-3 pr-3">{inv.plan_name ?? inv.plan_id}</td>
                        <td className="py-3 pr-3 text-[var(--chat-text-muted)]">
                          {formatDate(inv.paid_at)}
                        </td>
                        <td className="py-3 pr-3">{formatInr(inv.amount_inr)}</td>
                        <td className="py-3">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => downloadInvoice(inv)}
                            className="rounded-lg border border-[var(--chat-border)] px-3 py-1.5 text-xs font-medium text-[var(--chat-accent-soft-text)] hover:bg-[var(--chat-surface-elevated)] disabled:opacity-50"
                          >
                            {busy ? 'Opening…' : 'Download'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <Link
            to="/plans"
            className="mt-4 inline-block text-sm text-[var(--chat-accent-soft-text)] hover:underline"
          >
            Change or cancel plan →
          </Link>
        </div>
      )}
    </div>
  )
}

function Meta({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-[var(--chat-text-muted)]">{label}</dt>
      <dd className="mt-0.5 font-medium text-[var(--chat-text)]">{value}</dd>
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

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatInr(amount) {
  if (amount == null) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}