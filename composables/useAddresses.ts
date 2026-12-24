import { ref, onMounted, onScopeDispose, type PropType } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import type { Address, AddressDocument } from '~/types/address'

export const addressFormProps = {
  address: { type: Object as PropType<Address | null>, default: null },
  busy: Boolean,
}

export const addressFormEvents = {
  // The parameter only types the emitted payload.
  save: (data: AddressDocument) => {
    void data
    return true
  },
  cancel: () => true,
}

export function useAddresses(uid: string) {
  const app = useNuxtApp()
  const endpoint = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/me/addresses'
  const lifetime = new AbortController()
  onScopeDispose(() => lifetime.abort())
  const addresses = ref<Address[]>([])
  const ready = ref(false)
  const busy = ref(false)
  const error = ref('')
  const success = ref('')
  const editing = ref<Address | null | undefined>(undefined)
  const removing = ref('')
  function reset() {
    error.value = ''
    success.value = ''
    editing.value = undefined
    removing.value = ''
  }
  async function request(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    id = '',
    body?: AddressDocument,
  ) {
    if (busy.value) return
    busy.value = true
    error.value = ''
    success.value = ''
    try {
      const user = app.$firebaseAuth?.currentUser
      if (!user || user.uid !== uid) throw new Error()
      const token = await user.getIdToken()
      if (lifetime.signal.aborted || app.$firebaseAuth?.currentUser?.uid !== uid) return
      const response = await fetch(endpoint + (id ? '/' + encodeURIComponent(id) : ''), {
        method,
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(20000)]),
        headers: {
          Authorization: 'Bearer ' + token,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      })
      if (!response.ok) {
        if (response.status === 401)
          error.value = 'Oturum doğrulanamadı. Lütfen yeniden giriş yapın.'
        else if (response.status === 400) error.value = 'Adres bilgilerinizi kontrol edin.'
        else if (response.status === 404) error.value = 'Adres bulunamadı. Listeyi yenileyin.'
        else throw new Error()
        return
      }
      if (method === 'GET') {
        const { data } = (await response.json()) as { data: Address[] }
        addresses.value = data
        ready.value = true
        return
      }
      if (method === 'DELETE') {
        addresses.value = addresses.value.filter((row) => row.addressId !== id)
      } else {
        const { data } = (await response.json()) as { data: Address }
        addresses.value = id
          ? addresses.value.map((row) => (row.addressId === id ? data : row))
          : [data, ...addresses.value]
      }
      reset()
      success.value =
        method === 'DELETE' ? 'Adres silindi.' : id ? 'Adres güncellendi.' : 'Adres eklendi.'
      if (method === 'POST') return addresses.value[0]
    } catch {
      error.value =
        method === 'GET'
          ? 'Adresler yüklenemedi.'
          : 'İşlem doğrulanamadı. Tekrar denemeden önce listeyi yenileyin.'
    } finally {
      busy.value = false
    }
  }
  function load() {
    reset()
    ready.value = false
    return request('GET')
  }
  function edit(row: Address | null) {
    reset()
    editing.value = row
  }
  function save(data: AddressDocument) {
    const id = editing.value?.addressId
    return request(id ? 'PATCH' : 'POST', id, data)
  }
  function remove() {
    if (removing.value) return request('DELETE', removing.value)
  }
  onMounted(load)
  return {
    addresses,
    ready,
    busy,
    error,
    success,
    editing,
    removing,
    reset,
    load,
    edit,
    save,
    remove,
  }
}
