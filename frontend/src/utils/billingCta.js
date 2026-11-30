const MS_PER_DAY = 86_400_000

export function daysUntilBillingPeriodEnd(usage) {
  if (!usage?.prompts_period_end) return null
  const end = new Date(usage.prompts_period_end).getTime()
  if (Number.isNaN(end)) return null
  return (end - Date.now()) / MS_PER_DAY
}

/** True when the current billing period ends within `withinDays` (default 3). */
export function isBillingPeriodEndingSoon(usage, withinDays = 3) {
  if (!usage?.is_subscribed) return false
  const daysLeft = daysUntilBillingPeriodEnd(usage)
  if (daysLeft === null) return false
  return daysLeft <= withinDays
}

export function shouldShowSubscribePlanButton(usage) {
  return Boolean(usage && !usage.is_subscribed)
}

export function shouldShowUpgradeButton(usage, withinDays = 3) {
  return Boolean(usage?.is_subscribed && isBillingPeriodEndingSoon(usage, withinDays))
}