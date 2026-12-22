<script setup lang="ts">
import ProfileForm from '~/components/organisms/ProfileForm.vue'

defineProps({
  uid: { type: String, required: true },
  email: { type: String, required: true },
})
</script>

<template>
  <main>
    <section aria-labelledby="account-title">
      <h1 id="account-title">Hesabım</h1>
      <div class="identity">
        <i class="pi pi-user" aria-hidden="true" />
        <div>
          <span>E-posta adresi</span>
          <bdi>{{ email || 'E-posta adresi bulunamadı' }}</bdi>
        </div>
      </div>
      <ProfileForm :uid="uid" />
      <NuxtLink to="/adreslerim"><i class="pi pi-map-marker" aria-hidden="true" /> Adreslerim</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
a {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--yildiztek-border);
  color: var(--yildiztek-action-text);
  font-weight: 600;
}
main {
  padding: clamp(24px, 5vh, 64px) 16px;
  background: radial-gradient(ellipse at top, #ffe9d8, transparent 65%);
}
section {
  margin: auto;
  max-width: 520px;
  padding: clamp(20px, 5vw, 40px);
  background: var(--yildiztek-surface);
  border: 1px solid var(--yildiztek-border);
  border-radius: 24px;
  box-shadow: 0 14px 40px #532c0e0c;
}
h1 {
  margin: 0;
  font-size: 1.75rem;
  letter-spacing: -0.035em;
}
.identity {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 24px 0;
  padding: 16px;
  border-radius: 14px;
  background: var(--yildiztek-orange-soft);
  overflow-wrap: anywhere;
}
i {
  font-size: 1.4rem;
  color: #a44100;
}
span {
  display: block;
  margin-bottom: 4px;
  color: #625b55;
  font-size: 0.85rem;
}
bdi {
  font-weight: 600;
}
</style>
