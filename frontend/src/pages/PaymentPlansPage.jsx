import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'
import { BrandLockup } from '../components/BrandLogo'

export default function PaymentPlansPage() {
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()
  const [plans, setPlans] = useState([])
  const [markupPercent, setMarkupPercent] = useState(20)
  const [loading, setLoading] = useState(true)
  const [subscribing, setSubscribing] = useState(null)
  const [cancelling, setCancelling] = useState(false)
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
        <BrandLockup size="md" showTagline taglineProminent className="mb-8" />
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-violet-500">Paid access</p>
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

        {user?.is_subscribed && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-sm text-violet-200">
            <span>
              You are on plan:{' '}
              <strong>
                {plans.find((p) => p.id === user.subscribed_plan)?.name ?? user.subscribed_plan}
              </strong>
              .
            </span>
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="rounded-lg border border-violet-400/40 px-3 py-1.5 text-xs font-medium text-violet-100 hover:bg-violet-500/20 disabled:opacity-50"
            >
              {cancelling ? 'Cancelling…' : 'Cancel subscription'}
            </button>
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
        className="mt-6 w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {ctaLabel}
      </button>
    </div>
  )
}