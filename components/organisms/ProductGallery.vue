<script setup lang="ts">
import type { ProductImage } from '~/types/catalog'

const props = defineProps<{ images: ProductImage[] }>()
const unavailable = ref<string[]>([])
const photos = computed(() =>
  (props.images ?? []).filter((photo) => !unavailable.value.includes(photo.src)),
)
const selected = ref('')
const current = computed(
  () => photos.value.find((photo) => photo.src === selected.value) ?? photos.value[0],
)
const dialog = ref<HTMLDialogElement>()
const zoom = ref(false)

function skip(photo: ProductImage) {
  unavailable.value.push(photo.src)
  if (!current.value) dialog.value?.close()
}

function move(step: number) {
  if (!current.value || photos.value.length < 2) return
  const length = photos.value.length
  const index = (photos.value.indexOf(current.value) + step + length) % length
  selected.value = photos.value[index]!.src
}
</script>

<template>
  <section
    v-if="current"
    class="gallery"
    aria-label="Ürün fotoğrafları"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
  >
    <button
      type="button"
      class="main-photo"
      aria-label="Görseli büyüt"
      aria-haspopup="dialog"
      @click="dialog?.showModal()"
    >
      <img
        :key="current.src"
        :src="current.src"
        :alt="current.alt"
        :width="current.width"
        :height="current.height"
        fetchpriority="high"
        decoding="async"
        @error="skip(current)"
      />
      <i class="pi pi-search-plus" aria-hidden="true" />
    </button>
    <div v-if="photos.length > 1" class="previews">
      <button
        v-for="(photo, index) in photos"
        :key="photo.src"
        type="button"
        :aria-label="index + 1 + '. fotoğrafı göster'"
        :aria-pressed="photo.src === current.src"
        @click="selected = photo.src"
      >
        <img
          :src="photo.thumbnail"
          alt=""
          width="60"
          height="60"
          loading="lazy"
          @error="skip(photo)"
        />
      </button>
    </div>
    <dialog
      ref="dialog"
      aria-label="Büyütülmüş ürün görseli"
      @close="zoom = false"
      @click.self="dialog?.close()"
    >
      <div class="controls">
        <template v-if="photos.length > 1">
          <button type="button" aria-label="Önceki fotoğraf" @click="move(-1)">
            <i class="pi pi-chevron-left" />
          </button>
          <button type="button" aria-label="Sonraki fotoğraf" @click="move(1)">
            <i class="pi pi-chevron-right" />
          </button>
        </template>
        <button
          type="button"
          :aria-label="zoom ? 'Uzaklaştır' : 'Yakınlaştır'"
          @click="zoom = !zoom"
        >
          <i :class="zoom ? 'pi pi-search-minus' : 'pi pi-search-plus'" />
        </button>
        <button type="button" aria-label="Kapat" @click="dialog?.close()">
          <i class="pi pi-times" />
        </button>
      </div>
      <div class="viewer"><img :src="current.src" :alt="current.alt" :class="{ zoom }" /></div>
    </dialog>
  </section>
  <slot v-else />
</template>

<style scoped>
.gallery {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  background: white;
  padding: 48px 12px 12px;
}
button {
  background: white;
  color: var(--yildiztek-charcoal);
  border: 1px solid var(--yildiztek-border);
  border-radius: 10px;
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid #a34400;
}
.main-photo {
  position: relative;
  min-height: 0;
  border: 0;
  cursor: zoom-in;
}
img {
  display: block;
  object-fit: contain;
  width: 100%;
  height: 100%;
}
.main-photo i {
  position: absolute;
  right: 4px;
  bottom: 4px;
  padding: 10px;
  background: #fff;
  border-radius: 50%;
}
.previews,
.controls {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  padding-top: 8px;
}
.previews button {
  width: clamp(44px, 13vw, 64px);
  aspect-ratio: 1;
  padding: 4px;
}
[aria-pressed='true'] {
  border: 2px solid var(--yildiztek-orange);
}
dialog {
  width: min(94vw, 1100px);
  padding: 12px;
  border: 0;
  border-radius: 16px;
  margin: auto;
}
dialog::backdrop {
  background: #151313c9;
}
.controls {
  justify-content: flex-end;
  padding: 0 0 10px;
}
.controls button {
  width: 44px;
  height: 44px;
}
.viewer {
  overflow: auto;
  height: 72dvh;
}
.viewer .zoom {
  width: 200%;
  height: 200%;
  max-width: none;
}
</style>
