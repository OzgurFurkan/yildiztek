<template>
  <header class="auth-header">
    <AtomsBrandLogo />
  </header>
  <slot />
  <OrganismsAppFooter />
</template>

<style scoped>
.auth-header {
  display: flex;
  justify-content: center;
  padding: 20px 16px;
  color: var(--yildiztek-text);
  background: var(--yildiztek-surface);
  border-bottom: 1px solid var(--yildiztek-border);
}
</style>
