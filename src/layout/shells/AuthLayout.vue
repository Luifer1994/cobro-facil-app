<script setup>
import { AppLogo } from '@/components/ui'
</script>

<template>
  <div class="auth">
    <aside class="auth__brand">
      <AppLogo name="Cobro Fácil" caption="Gestión de cobros" size="lg" class="auth__logo" />
      <div class="auth__pitch">
        <h2>Tus cobros, en orden y en un solo lugar.</h2>
        <ul>
          <li><i class="pi pi-building" aria-hidden="true" />Cada negocio con su propia información</li>
          <li><i class="pi pi-shield" aria-hidden="true" />Tu equipo entra con su rol y sus permisos</li>
          <li><i class="pi pi-mobile" aria-hidden="true" />En la web, iOS y Android</li>
        </ul>
      </div>
      <p class="auth__foot">Cobro Fácil</p>
    </aside>
    <main class="auth__panel">
      <div class="auth__card">
        <AppLogo name="Cobro Fácil" class="auth__mobile-logo" />
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth { min-height: 100dvh; display: grid; }
.auth__brand { display: none; }
.auth__panel {
  display: grid;
  place-items: center;
  padding: calc(1.5rem + var(--safe-top)) 1.25rem calc(1.5rem + var(--safe-bottom));
}
.auth__card { display: grid; gap: 1.75rem; width: min(100%, 25rem); }
@media (min-width: 960px) {
  .auth { grid-template-columns: minmax(26rem, 1fr) minmax(30rem, 1.1fr); }
  .auth__brand {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 2.5rem;
    overflow: hidden;
    color: #e9fbf8;
    background:
      radial-gradient(40rem 26rem at 110% -10%, rgba(45, 212, 191, 0.35), transparent 60%),
      radial-gradient(30rem 22rem at -20% 110%, rgba(20, 184, 166, 0.3), transparent 60%),
      linear-gradient(160deg, #0b3b37, #072523 60%, #04191a);
  }
  .auth__brand::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%);
    pointer-events: none;
  }
  .auth__logo :deep(.logo__caption) { color: rgba(233, 251, 248, 0.7); }
  .auth__pitch { position: relative; z-index: 1; display: grid; gap: 1.5rem; max-width: 26rem; }
  .auth__pitch h2 { font-size: 2rem; line-height: 1.15; letter-spacing: -0.04em; font-weight: 700; }
  .auth__pitch ul { display: grid; gap: 0.85rem; margin: 0; padding: 0; list-style: none; color: rgba(233, 251, 248, 0.85); }
  .auth__pitch li { display: flex; align-items: center; gap: 0.75rem; }
  .auth__pitch li i { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 10px; background: rgba(255, 255, 255, 0.08); color: #5eead4; }
  .auth__foot { position: relative; z-index: 1; color: rgba(233, 251, 248, 0.55); font-size: 0.82rem; }
  .auth__mobile-logo { display: none; }
}
</style>
