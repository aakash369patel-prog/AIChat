const IMAGE_INTENT_PATTERN =
  /\b(create|generate|make|draw|render|design)\s+(?:me\s+)?(?:an?\s+)?(?:ai\s+)?(?:image|picture|photo|illustration|artwork|poster)\b/i

const SLASH_IMAGE_PATTERN = /^\/(?:image|img|create-image|createimage)\b/i

export function textRequestsImageCreation(text) {
  const trimmed = text?.trim() || ''
  if (!trimmed) return false
  if (SLASH_IMAGE_PATTERN.test(trimmed)) return true
  return IMAGE_INTENT_PATTERN.test(trimmed)
}

/**
 * Use explicit image mode, or infer it from natural-language / slash prompts when allowed.
 */
export function resolveMessageMode(text, currentMode, allowsImage) {
  if (currentMode === 'image') return 'image'
  if (allowsImage && textRequestsImageCreation(text)) return 'image'
  return 'chat'
}