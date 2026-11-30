import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'
import {
  downloadSubscriptionInvoicePdf,
  invoicePdfErrorMessageAsync,
} from '../utils/invoicePdf'

export default function PaymentPlansPage() {
  const navigate = useNavigate()
  const { user, subscription, refreshUser } = useAuth()
  const [plans, setPlans] = useState([])
  const [markupPercent, setMarkupPercent] = useState(20)
  const [loading, setLoading] = useState(true)
  const [subscribing, setSubscribing] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [invoiceOpening, setInvoiceOpening] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/billing/plans')
      .then((res) => {
        setPlans(res.data.plans)
        setMarkupPercent(res.data.markup_percent ?? 20)
      })
      .catch(() => setError('Could not load plans.'))
      .finally(() => setLoading(false))
  }, [])

  const handleCancel = async () => {
    if (!window.confirm('Cancel your subscription and return to free trial limits?')) {
      return
    }
    setError('')
    setCancelling(true)
    try {
      await api.post('/billing/cancel')
      await refreshUser()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel subscription.')
    } finally {
      setCancelling(false)
    }
  }

  const openInvoicePdf = async () => {
    const inv = subscription?.latest_invoice
    if (!inv) return
    setInvoiceOpening(true)
    setError('')
    try {
      await downloadSubscriptionInvoicePdf(inv)
    } catch (err) {
      setError(await invoicePdfErrorMessageAsync(err))
    } finally {
      setInvoiceOpening(false)
    }
  }

  const handleSubscribe = async (planId) => {
    setError('')
    setSubscribing(planId)
    try {
      await api.post('/billing/subscribe', { plan_id: planId })
      await refreshUser()
      navigate('/', { replace: true, state: { subscribed: true } })
    } catch (err) {
      setError(err.response?.data?.message || 'Subscription failed. Try again.')
    } finally {
      setSubscribing(null)
    }
  }

  return (
    <div className="relative min-h-full bg-[var(--chat-bg)] px-4 py-10 text-[var(--chat-text)]">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-5xl">
        <BrandLockup size="md" className="mb-8" />
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-accent text-sm font-medium">Paid access</p>
            <h1 className="mt-1 text-3xl font-semibold text-[var(--chat-text)]">Choose your plan</h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--chat-text-muted)]">
              Pick the tier that fits how you chat. All prices are in Indian Rupees (INR) and
              include a {markupPercent}% platform fee on the base amount.
            </p>
          </div>
          <Link
            to="/"
            className="rounded-lg border border-[var(--chat-border)] px-4 py-2 text-sm text-[var(--chat-text-muted)] transition hover:bg-[var(--chat-surface-elevated)] hover:text-[var(--chat-text)]"
          >
            ← Back to chat
          </Link>
        </div>

        {(subscription?.is_subscribed || user?.is_subscribed) && (
          <div className="notice-accent mb-6 rounded-xl px-4 py-4 text-sm text-[var(--chat-text)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-[var(--chat-text)]">Your subscription</p>
                <ul className="mt-2 space-y-1 text-[var(--chat-text-muted)]">
                  <li>
                    Plan:{' '}
                    <strong>
                      {subscription?.plan_name ??
                        plans.find((p) => p.id === user?.subscribed_plan)?.name ??
                        user?.subscribed_plan}
                    </strong>
                  </li>
                  {subscription?.subscribed_at && (
                    <li>Started: {formatPlanDate(subscription.subscribed_at)}</li>
                  )}
                  {subscription?.expires_at && (
                    <li>Current period ends: {formatPlanDate(subscription.expires_at)}</li>
                  )}
                  {subscription?.latest_invoice && (
                    <li>
                      Latest invoice:{' '}
                      <button
                        type="button"
                        disabled={invoiceOpening}
                        onClick={openInvoicePdf}
                        className="link-accent font-medium underline decoration-[color-mix(in_srgb,var(--chat-accent-strong)_60%,transparent)] underline-offset-2 disabled:opacity-50"
                      >
                        {invoiceOpening
                          ? 'Opening…'
                          : `${subscription.latest_invoice.invoice_number} (${formatInr(subscription.latest_invoice.amount_inr)})`}
                      </button>
                    </li>
                  )}
                </ul>
              </div>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="shrink-0 rounded-lg border border-[var(--chat-border)] px-3 py-1.5 text-xs font-medium text-[var(--chat-text-muted)] hover:bg-[var(--chat-surface-elevated)] hover:text-[var(--chat-text)] disabled:opacity-50"
              >
                {cancelling ? 'Cancelling…' : 'Cancel subscription'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-[var(--chat-text-muted)]">Loading plans...</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                markupPercent={markupPercent}
                isCurrent={user?.subscribed_plan === plan.id}
                hasSubscription={Boolean(user?.is_subscribed)}
                loading={subscribing === plan.id}
                onSelect={() => handleSubscribe(plan.id)}
              />
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-[var(--chat-text-muted)]">
          Demo checkout: selecting a plan activates subscription in the app without a real payment
          gateway. Integrate Razorpay (or Stripe INR) here for production.
        </p>
      </div>
    </div>
  )
}

function formatPlanDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function PlanCard({ plan, markupPercent, isCurrent, hasSubscription, loading, onSelect }) {
  const disabled = isCurrent || loading
  const ctaLabel = loading
    ? 'Activating...'
    : isCurrent
      ? 'Current plan'
      : hasSubscription
        ? 'Switch to this plan'
        : 'Subscribe'
  return (
    <div className="flex flex-col rounded-2xl border border-[var(--chat-border)] bg-[var(--chat-surface)] p-6 shadow-lg">
      <h2 className="text-lg font-semibold text-[var(--chat-text)]">{plan.name}</h2>
      <p className="mt-2 flex-1 text-sm text-[var(--chat-text-muted)]">{plan.description}</p>
      <p className="mt-4 text-xs text-[var(--chat-text-muted)]">{plan.prompts_included}</p>

      <div className="mt-6 border-t border-[var(--chat-border)] pt-4">
        <p className="text-xs text-[var(--chat-text-muted)]">
          Base {formatInr(plan.base_price_inr)} + {markupPercent}% fee (
          {formatInr(plan.markup_amount_inr)})
        </p>
        <p className="mt-1 text-3xl font-bold text-[var(--chat-text)]">
          {formatInr(plan.price_inr)}
          <span className="text-sm font-normal text-[var(--chat-text-muted)]"> / {plan.billing_period}</span>
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        className="btn-accent mt-6 w-full rounded-lg py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed"
      >
        {ctaLabel}
      </button>
    </div>
  )
}