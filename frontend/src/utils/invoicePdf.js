import api from '../api/axios'

/**
 * @param {{ id?: number | null; invoice_number?: string }} invoice
 * @returns {Promise<void>}
 */
export async function downloadSubscriptionInvoicePdf(invoice) {
  if (!invoice) {
    throw new Error('No invoice')
  }

  const path = invoice.id
    ? `/billing/invoices/${invoice.id}/pdf`
    : '/billing/invoice/pdf'

  const res = await api.get(path, { responseType: 'blob' })
  const blob = new Blob([res.data], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener,noreferrer')
  const link = document.createElement('a')
  link.href = url
  const safeName = (invoice.invoice_number || 'invoice').replace(/[^\w.-]+/g, '_')
  link.download = `invoice-${safeName}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/**
 * @param {unknown} err
 * @returns {string}
 */
export function invoicePdfErrorMessage(err) {
  if (err?.response?.data instanceof Blob) {
    return 'Could not generate invoice PDF.'
  }
  return err?.response?.data?.message || 'Could not generate invoice PDF.'
}

/**
 * @param {unknown} err
 * @returns {Promise<string>}
 */
export async function invoicePdfErrorMessageAsync(err) {
  if (err?.response?.data instanceof Blob) {
    try {
      const text = await err.response.data.text()
      const json = JSON.parse(text)
      return json.message || 'Could not generate invoice PDF.'
    } catch {
      return 'Could not generate invoice PDF.'
    }
  }
  return err?.response?.data?.message || 'Could not generate invoice PDF.'
}