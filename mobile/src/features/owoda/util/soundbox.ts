import * as Speech from 'expo-speech'

const announcedInvoices = new Set<string>()

export function announcePaymentReceived(params: {
  invoiceId: string
  amountNgn: number
  tokenSymbol: string
  enabled: boolean
}) {
  if (!params.enabled) return
  if (announcedInvoices.has(params.invoiceId)) return
  announcedInvoices.add(params.invoiceId)

  const roundedNgn = Math.round(params.amountNgn)
  const spokenAmount = roundedNgn.toLocaleString('en-US')
  const phrase = `Payment received! ${spokenAmount} Naira confirmed in ${params.tokenSymbol} on Solana.`

  Speech.stop()
  Speech.speak(phrase, {
    language: 'en-NG',
    rate: 0.96,
    pitch: 1.0,
  })
}

export function speakSoundboxTest() {
  Speech.stop()
  Speech.speak('Owoda SoundBox is ready. Payment received: 15,000 Naira confirmed on Solana.', {
    language: 'en-NG',
    rate: 0.96,
    pitch: 1.0,
  })
}

export function stopSoundbox() {
  Speech.stop()
}
