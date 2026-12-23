import { computed, onMounted, onScopeDispose, ref } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import type { Product } from '~/types/catalog'
import type { ApiResponse } from '~/types/api'

type Row = Product & { categoryName: string; categoryIcon: string; quantity: number | null }
const normalize = (value: string) =>
  value.trim().normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i')

export function useAdminStock() {
  const app = useNuxtApp()
  const uid = app.$firebaseAuth?.currentUser?.uid
  const url = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/admin/stock'
  const lifetime = new AbortController()
  const rows = ref<Row[]>([])
  const search = ref('')
  const category = ref('')
  const status = ref('')
  const busy = ref(false)
  const message = ref('')
  const error = ref('')
  const editing = ref('')
  const draft = ref('')
  const valid = computed(
    () => /^\d+$/.test(draft.value) && Number.isSafeInteger(Number(draft.value)),
  )
  const categories = computed(() => [...new Set(rows.value.map((p) => p.categoryName))])
  function state(n: number | null) {
    return n === null ? 'Tanımsız' : n === 0 ? 'Tükendi' : 'Stokta'
  }
  const filtered = computed(() =>
    rows.value.filter(
      (p) =>
        (!category.value || category.value === p.categoryName) &&
        (!status.value || status.value === state(p.quantity)) &&
        normalize([p.brand, p.name, p.id].join(' ')).includes(normalize(search.value)),
    ),
  )

  function edit(row: Row) {
    editing.value = row.id
    draft.value = row.quantity?.toString() ?? ''
    message.value = ''
  }

  async function request(row?: Row) {
    if (busy.value || (row && (!valid.value || editing.value !== row.id))) return
    busy.value = true
    message.value = ''
    error.value = ''
    try {
      const user = app.$firebaseAuth?.currentUser
      if (!user || user.uid !== uid) throw new Error()
      const token = await user.getIdToken()
      if (app.$firebaseAuth?.currentUser?.uid !== uid || lifetime.signal.aborted) return
      const response = await fetch(row ? url + '/' + encodeURIComponent(row.id) : url, {
        method: row ? 'PATCH' : 'GET',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: row
          ? JSON.stringify({ expected: row.quantity, quantity: Number(draft.value) })
          : undefined,
        signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(12000)]),
        redirect: 'error',
        cache: 'no-store',
      })
      if (!response.ok) {
        if (response.status === 409) error.value = 'Stok değişti. Listeyi yenileyip tekrar deneyin.'
        else if ([401, 403].includes(response.status)) {
          rows.value = []
          error.value = 'Yönetici erişimi doğrulanamadı.'
        } else throw new Error()
        return
      }
      if (row) {
        const result: ApiResponse<Pick<Row, 'id' | 'quantity'>> = await response.json()
        row.quantity = result.data.quantity
        message.value = row.name + ' stok miktarı güncellendi.'
      } else {
        const result: ApiResponse<Row[]> = await response.json()
        rows.value = result.data
      }
      editing.value = ''
    } catch {
      error.value = 'Stok bilgisi doğrulanamadı. Listeyi yenileyin.'
    } finally {
      busy.value = false
    }
  }
  onMounted(() => request())
  onScopeDispose(() => lifetime.abort())
  return {
    categories,
    search,
    category,
    status,
    filtered,
    state,
    busy,
    message,
    error,
    editing,
    draft,
    valid,
    edit,
    request,
  }
}
