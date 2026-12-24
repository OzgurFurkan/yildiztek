// Format checks for the simulated payment form. Values are never stored or sent.
export interface CardFields {
  holder: string
  number: string
  expiry: string
  cvv: string
}

export type CardErrors = Record<keyof CardFields, string>

function passesLuhn(digits: string) {
  let sum = 0
  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index])
    if (index % 2) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2
    sum += digit
  }
  return sum % 10 === 0
}

function holderError(value: string) {
  const name = value.trim()
  if (!name) return 'Kart sahibinin adını girin.'
  return /^\p{L}[\p{L}'.-]*(\s+\p{L}[\p{L}'.-]*)+$/u.test(name)
    ? ''
    : 'Ad ve soyadı yalnızca harflerle girin.'
}

function numberError(value: string) {
  const digits = value.replace(/\s/g, '')
  if (!digits) return 'Kart numarasını girin.'
  return /^\d{13,19}$/.test(digits) && passesLuhn(digits) ? '' : 'Geçerli bir kart numarası girin.'
}

function expiryError(value: string, now: Date) {
  const text = value.trim()
  if (!text) return 'Son kullanma tarihini girin.'
  const match = /^(0[1-9]|1[0-2])\s*\/?\s*(\d{2})$/.exec(text)
  if (!match) return 'Tarihi AA/YY biçiminde girin.'
  // Day 1 of the following month: a card stays valid through its expiry month.
  return new Date(2000 + Number(match[2]), Number(match[1]), 1) > now
    ? ''
    : 'Kartın son kullanma tarihi geçmiş.'
}

function cvvError(value: string) {
  if (!value) return 'CVV kodunu girin.'
  return /^\d{3,4}$/.test(value) ? '' : 'CVV 3 veya 4 rakam olmalıdır.'
}

export function validateCard(card: CardFields, now = new Date()): CardErrors {
  return {
    holder: holderError(card.holder),
    number: numberError(card.number),
    expiry: expiryError(card.expiry, now),
    cvv: cvvError(card.cvv),
  }
}
