<script setup lang="ts">
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import AddressForm from '~/components/organisms/AddressForm.vue'
import type { Address, AddressDocument } from '~/types/address'

const props = defineProps<{
  open: boolean
  address: Address | null
  busy: boolean
  error: string
}>()
const emit = defineEmits<{ save: [data: AddressDocument]; cancel: []; reload: [] }>()

// A running request cannot be abandoned by closing the window.
function close() {
  if (!props.busy) emit('cancel')
}
</script>

<template>
  <Dialog
    :visible="open"
    modal
    :draggable="false"
    :closable="!busy"
    :close-on-escape="!busy"
    :header="address ? 'Adresi düzenle' : 'Yeni adres'"
    :style="{ width: 'min(640px, calc(100vw - 24px))' }"
    @update:visible="close"
  >
    <div v-if="open" class="address-dialog">
      <div v-if="error" class="failure" role="alert">
        {{ error }}
        <Button type="button" label="Listeyi yenile" severity="secondary" :disabled="busy" @click="emit('reload')" />
      </div>
      <AddressForm
        hide-title
        :address="address"
        :busy="busy"
        @save="emit('save', $event)"
        @cancel="close"
      />
    </div>
  </Dialog>
</template>

<style scoped>
.address-dialog {
  color: var(--yildiztek-charcoal);
  line-height: 1.5;
}

.failure {
  margin-bottom: 16px;
  color: #a22b16;
}

.address-dialog :deep(button) {
  padding: 11px 16px;
  border-radius: 10px;
  font-weight: 600;
}

.address-dialog :deep(button[type='submit']) {
  border: none;
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
}
</style>
