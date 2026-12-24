export function emailError(value: string): string {
  const address = value.trim()
  if (!address) return 'E-posta adresinizi girin.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? '' : 'Geçerli bir e-posta adresi girin.'
}
