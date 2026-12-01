export function apiErrorMessage(err, fallback = 'Something went wrong.') {
  const data = err?.response?.data
  if (typeof data?.message === 'string' && data.message.trim() !== '') {
    return data.message
  }
  const errors = data?.errors
  if (errors && typeof errors === 'object') {
    const first = Object.values(errors).flat().find((v) => typeof v === 'string')
    if (first) {
      return first
    }
  }
  return fallback
}