<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from '#imports'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import LoginDialog from '~/components/organisms/LoginDialog.vue'
import MiniCart from '~/components/organisms/MiniCart.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const toast = useToast()
const route = useRoute()

// Subscribe after the Toast child is mounted, otherwise early messages are lost.
onMounted(() => {
  watch(
    () => ui.toasts.length,
    () => {
      for (const message of ui.takeToasts()) toast.add({ ...message, life: 3000 })
    },
    { immediate: true },
  )
})

watch(() => route.fullPath, ui.closeOverlays)
</script>

<template>
  <Toast position="top-center" />
  <MiniCart />
  <LoginDialog />
</template>
