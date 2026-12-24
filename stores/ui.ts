import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ToastNotification } from '../types/ui'

export const useUiStore = defineStore('ui', () => {
  /** Waiting to be handed to PrimeVue Toast by AppOverlays. */
  const toasts = ref<ToastNotification[]>([])
  const miniCartOpen = ref(false)
  const loginModalOpen = ref(false)

  function notify(toast: ToastNotification) {
    toasts.value.push(toast)
  }

  function takeToasts() {
    return toasts.value.splice(0)
  }

  function openMiniCart() {
    miniCartOpen.value = true
  }

  function openLogin() {
    loginModalOpen.value = true
  }

  function closeOverlays() {
    miniCartOpen.value = false
    loginModalOpen.value = false
  }

  return { toasts, miniCartOpen, loginModalOpen, notify, takeToasts, openMiniCart, openLogin, closeOverlays }
})
