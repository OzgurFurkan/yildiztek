<script setup lang="ts">
import AuthForm from '~/components/organisms/AuthForm.vue'
import PasswordResetForm from '~/components/organisms/PasswordResetForm.vue'

defineProps({ register: Boolean, reset: Boolean })
</script>

<template>
  <main>
    <section aria-labelledby="auth-heading">
      <div class="emblem" aria-hidden="true">
        <i :class="register ? 'pi pi-user-plus' : reset ? 'pi pi-key' : 'pi pi-lock'" />
      </div>
      <h1 id="auth-heading">{{ register ? 'Hesap oluştur' : reset ? 'Şifreni sıfırla' : 'Tekrar hoş geldin' }}</h1>
      <p>
        {{
          register
            ? 'Yıldıztek’e e-posta adresinle katıl.'
            : reset
              ? 'E-posta adresine bir sıfırlama bağlantısı gönderelim.'
              : 'Yıldıztek hesabına giriş yap.'
        }}
      </p>
      <PasswordResetForm v-if="reset" />
      <AuthForm v-else :register="register" />
      <footer>
        {{
          register ? 'Zaten hesabın var mı?' : reset ? 'Şifreni hatırladın mı?' : 'Henüz hesabın yok mu?'
        }}
        <NuxtLink :to="{ path: register || reset ? '/giris' : '/kayit', query: $route.query.devam === 'sepet' ? { devam: 'sepet' } : {} }">{{
          register || reset ? 'Giriş yap' : 'Kayıt ol'
        }}</NuxtLink>
      </footer>
    </section>
  </main>
</template>

<style scoped>
main {
  padding: clamp(24px, 5vh, 64px) 16px;
  background: radial-gradient(ellipse at top, #ffe9d8, transparent 65%);
}
section {
  margin: auto;
  max-width: 460px;
  padding: 32px clamp(20px, 5vw, 40px) 26px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 24px;
  background: var(--yildiztek-surface);
  box-shadow: 0 14px 40px #532c0e0c;
}
.emblem {
  display: grid;
  place-items: center;
  margin: auto;
  width: 56px;
  height: 56px;
  background: var(--yildiztek-orange-soft);
  border-radius: 18px;
  color: #b54700;
}
.emblem i {
  font-size: 1.55rem;
}
h1,
p,
footer {
  text-align: center;
}
h1 {
  margin: 16px 0 6px;
  font-size: clamp(1.5rem, 5vw, 1.875rem);
  letter-spacing: -0.035em;
}
p,
footer {
  color: #625b55;
  font-size: 0.95rem;
  line-height: 1.5;
}
p {
  margin: 0 0 26px;
}
footer {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--yildiztek-border);
}
a {
  color: #a44100;
  font-weight: 700;
  text-underline-offset: 3px;
  white-space: nowrap;
}
</style>
