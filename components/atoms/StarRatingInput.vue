<script setup lang="ts">
/** 0 means that nothing is selected yet. */
const value = defineModel<number>({ required: true })
defineProps<{ name: string; invalid?: boolean }>()
</script>
<template>
  <fieldset :aria-invalid="invalid">
    <legend>Puanınız</legend>
    <label v-for="star in 5" :key="star">
      <input v-model="value" type="radio" :name="name" :value="star" />
      <i class="pi" :class="star <= value ? 'pi-star-fill' : 'pi-star'" aria-hidden="true" />
      <span>{{ star }} yıldız</span>
    </label>
  </fieldset>
</template>
<style scoped>
fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}
legend {
  margin-bottom: 6px;
  font-size: 0.9rem;
  font-weight: 600;
}
label {
  position: relative;
  display: inline-block;
  padding: 4px;
  color: #f39b27;
  font-size: 22px;
  cursor: pointer;
}
input,
span {
  position: absolute;
  overflow: hidden;
  width: 1px;
  height: 1px;
  opacity: 0;
}
label:focus-within {
  border-radius: 6px;
  outline: 2px solid #ac4400;
}
</style>
