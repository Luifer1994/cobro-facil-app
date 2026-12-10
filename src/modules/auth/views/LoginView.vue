<script setup>
import { AppButton, AppForm, AppFormField, AppInput, AppOptionCard, AppPassword } from '@/components/ui'
import { useLoginFlow } from '@/modules/auth/composables'

const {
  step, title, subtitle, email, password, emailError, passwordError, tenantOptions, destination,
  isAdmin, lookingUp, isPending, canGoBack, chooseTenant, submit, back,
} = useLoginFlow()
</script>

<template>
  <div class="login">
    <header class="login__head">
      <AppButton v-if="canGoBack" icon="pi pi-arrow-left" text severity="secondary" size="small" aria-label="Volver" class="login__back" @click="back" />
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </header>

    <AppForm v-if="step === 'email'" @submit="submit">
      <AppFormField label="Correo" :error="emailError">
        <AppInput v-model="email" icon="pi pi-envelope" type="email" autocomplete="username" placeholder="tu@correo.com" autofocus />
      </AppFormField>
      <AppButton type="submit" label="Continuar" icon="pi pi-arrow-right" icon-pos="right" :loading="lookingUp" fluid />
    </AppForm>

    <div v-else-if="step === 'tenant'" class="login__options">
      <AppOptionCard
        v-for="tenant in tenantOptions"
        :key="tenant.id"
        :title="tenant.name"
        :description="tenant.description"
        :avatar="tenant.name"
        @select="chooseTenant(tenant.id)"
      />
      <AppOptionCard v-if="isAdmin" title="Panel central" description="Administra la plataforma" icon="pi pi-cog" @select="chooseTenant(null)" />
    </div>

    <AppForm v-else @submit="submit">
      <div class="login__who">
        <i class="pi pi-user" aria-hidden="true" />
        <span>
          <strong>{{ email }}</strong>
          <small>Entrando a {{ destination }}</small>
        </span>
      </div>
      <AppFormField label="Contraseña" :error="passwordError">
        <AppPassword v-model="password" autocomplete="current-password" placeholder="••••••••" autofocus />
      </AppFormField>
      <AppButton type="submit" label="Entrar" :loading="isPending" fluid />
    </AppForm>

    <p class="login__foot">¿No tienes acceso? Pídeselo al administrador de tu negocio.</p>
  </div>
</template>

<style scoped>
.login { display: grid; gap: 1.5rem; }
.login__head { display: grid; gap: 0.4rem; }
.login__back { justify-self: start; margin: 0 0 0.25rem -0.5rem; }
.login__head h1 { font-size: 1.75rem; letter-spacing: -0.04em; font-weight: 700; }
.login__head p { color: var(--muted); }
.login__options { display: grid; gap: 0.6rem; }
.login__who { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0.9rem; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--surface-2); }
.login__who i { display: grid; place-items: center; width: 2.1rem; height: 2.1rem; border-radius: 999px; background: var(--brand-soft); color: var(--brand); }
.login__who span { display: grid; min-width: 0; line-height: 1.3; }
.login__who strong { font-size: 0.9rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
.login__who small { color: var(--muted); font-size: 0.8rem; }
.login__foot { color: var(--subtle); font-size: 0.82rem; text-align: center; }
</style>
