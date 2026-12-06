import { Share } from 'react-native'
import type { InvoiceRecord } from '../data-access/owoda-api'

function csvEscape(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value)
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n') || raw.includes('\r')) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function buildMerchantStatementCsv(invoices: InvoiceRecord[], businessName: string): string {
  const header = [
    'Date',
    'Time',
    'Business',
    'Invoice ID',
    'Status',
    'Quoted NGN',
    'Receipt NGN',
    'Token',
    'Token Amount',
    'Cluster',
    'Memo',
    'Payer Address',
    'Tx Signature',
  ]

  const rows = invoices.map((inv) => {
    const dt = new Date(inv.paidAt ?? inv.createdAt)
    const dateStr = dt.toISOString().slice(0, 10)
    const timeStr = dt.toTimeString().slice(0, 8)
    return [
      dateStr,
      timeStr,
      inv.merchantName || businessName,
      inv.id,
      inv.status,
      inv.amountNgn.toFixed(2),
      inv.payment ? inv.payment.amountNgnAtReceipt.toFixed(2) : '',
      inv.tokenSymbol,
      inv.tokenAmount,
      inv.cluster,
      inv.memo ?? '',
      inv.payment?.payerAddress ?? '',
      inv.payment?.signature ?? '',
    ]
      .map(csvEscape)
      .join(',')
  })

  return [header.join(','), ...rows].join('\n')
}

export async function shareMerchantStatementCsv(invoices: InvoiceRecord[], businessName: string) {
  const csv = buildMerchantStatementCsv(invoices, businessName)
  const today = new Date().toISOString().slice(0, 10)
  await Share.share({
    title: `Owoda Merchant Statement (${today}).csv`,
    message: csv,
  })
}
