import { computed, ref } from 'vue'
import type { Address, AddressDocument } from '~/types/address'
import { useAddresses } from './useAddresses'

export const checkoutAddressEvents = {
  proceed: (delivery: Address, billing: Address) => !!delivery.addressId && !!billing.addressId,
}

export function useCheckoutAddresses(uid: string) {
  const book = useAddresses(uid)
  const same = ref(true)
  const choices = ref({ delivery: '', billing: '' })
  const fields = computed(() =>
    same.value ? (['delivery'] as const) : (['delivery', 'billing'] as const),
  )
  const adding = ref<'delivery' | 'billing' | null>(null)
  const delivery = computed(() =>
    book.addresses.value.find((row) => row.addressId === choices.value.delivery),
  )
  const billing = computed(() =>
    same.value
      ? delivery.value
      : book.addresses.value.find((row) => row.addressId === choices.value.billing),
  )
  async function save(data: AddressDocument) {
    const target = adding.value
    if (!target) return
    const created = await book.save(data)
    if (created) {
      choices.value[target] = created.addressId
      adding.value = null
    }
  }
  function cancel() {
    book.reset()
    adding.value = null
  }
  return { ...book, same, choices, fields, adding, delivery, billing, save, cancel }
}
