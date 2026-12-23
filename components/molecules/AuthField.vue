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
      <AtomsPasswordToggle v-if="autocomplete.endsWith('-password')" v-model="visible" :id="id" :label="label" />
    </div>
    <AtomsFieldNote :id="id" :error="error" :hint="hint" />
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
</style>
