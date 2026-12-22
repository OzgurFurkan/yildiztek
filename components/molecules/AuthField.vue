<script setup lang="ts">
import { ref } from 'vue'
import InputText from 'primevue/inputtext'

const value = defineModel({ type: String, required: true })
defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  autocomplete: { type: String, required: true },
  error: { type: String, required: true },
  hint: String,
})
const visible = ref(false)
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <div class="control">
      <InputText
        :id="id"
        v-model="value"
        :type="
          autocomplete === 'email'
            ? 'email'
            : autocomplete === 'name' || visible
              ? 'text'
              : 'password'
        "
        :autocomplete="autocomplete"
        :invalid="!!error"
        :aria-invalid="!!error"
        :aria-describedby="error || hint ? id + '-note' : undefined"
        required
        spellcheck="false"
        :autocapitalize="autocomplete === 'name' ? 'words' : 'none'"
      />
      <button
        v-if="autocomplete.endsWith('-password')"
        type="button"
        :aria-label="label + (visible ? ' alanını gizle' : ' alanını göster')"
        :aria-controls="id"
        @click="visible = !visible"
      >
        <i :class="visible ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true" />
      </button>
    </div>
    <small v-if="error || hint" :id="id + '-note'" :class="{ invalid: error }">{{
      error || hint
    }}</small>
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: 7px;
  min-width: 0;
}
label {
  font-size: 0.9rem;
  font-weight: 600;
}
.control {
  position: relative;
}
.control input {
  width: 100%;
  min-height: 48px;
  padding: 0 46px 0 14px;
  border-radius: 10px;
  font-size: 1rem;
}
.control input[type='email'] {
  padding-right: 14px;
}
.control input:focus,
button:focus-visible {
  outline: 2px solid #ac4400;
  outline-offset: 2px;
}
.control input:focus {
  border-color: var(--yildiztek-orange);
}
button {
  position: absolute;
  right: 2px;
  top: 2px;
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  color: var(--yildiztek-nav-text);
  cursor: pointer;
}
small {
  color: #625b55;
}
.invalid {
  color: #ae2525;
}
</style>
