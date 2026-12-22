export const addressFields = {
  title: { label: 'Adres başlığı', max: 40, autocomplete: 'off' },
  fullName: { label: 'Ad soyad', max: 80, autocomplete: 'name' },
  city: { label: 'İl', max: 60, autocomplete: 'address-level1' },
  district: { label: 'İlçe', max: 60, autocomplete: 'address-level2' },
  neighborhood: { label: 'Mahalle', max: 100, autocomplete: 'address-level3' },
  postalCode: { label: 'Posta kodu (isteğe bağlı)', max: 5, autocomplete: 'postal-code' },
  streetAddress: { label: 'Açık adres', max: 400, autocomplete: 'street-address' },
  phone: { label: 'Telefon', max: 24, autocomplete: 'tel' },
} as const

export type AddressField = keyof typeof addressFields
export type AddressDocument = Record<Exclude<AddressField, 'postalCode'>, string> & {
  postalCode?: string
}
export type Address = AddressDocument & { addressId: string }

export function parseAddress(input: unknown, previous?: AddressDocument): AddressDocument | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const keys = Object.keys(input)
  if (!keys.length || keys.some((key) => !Object.hasOwn(addressFields, key))) return null
  const source: Record<string, unknown> = { ...previous, ...input }
  const result = {} as AddressDocument
  for (const field of Object.keys(addressFields) as AddressField[]) {
    const value = source[field]
    if (field === 'postalCode' && value === undefined) continue
    if (typeof value !== 'string' || value.length > addressFields[field].max) return null
    const text = value.trim()
    if (field === 'postalCode' && !text) continue
    if (!text || (field === 'postalCode' && !/^\d{5}$/.test(text))) return null
    if (field === 'phone' && !/^\+?\d{10,15}$/.test(text.replace(/[ ()-]/g, ''))) return null
    result[field] = text
  }
  return result
}
