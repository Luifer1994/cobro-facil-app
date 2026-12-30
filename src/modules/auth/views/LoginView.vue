<script setup>
import { AppButton, AppButtonNext, AppButtonWhatsApp } from '@/components/ui/buttons'
import { AppListItem } from '@/components/ui/display'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputPassword } from '@/components/ui/inputs'
import { useLoginFlow } from '@/modules/auth/composables'
import { LegalConsent } from '@/modules/legal/components'

const {
  step, copy, identifier, identifierLabel, password, identifierError, passwordError, tenantOptions, destination,
  lookingUp, isPending, canGoBack, chooseTenant, submit, back, accessRequest,
} = useLoginFlow()
</script>

<template>
  <div class="flex flex-col gap-5">
    <header class="flex flex-col gap-2">
      <AppButton v-if="canGoBack" label="Volver" variant="ghost" size="sm" icon="icon-[solar--alt-arrow-left-linear]" class="-ml-3 self-start" @click="back" />
      <p class="text-[11.5px] font-bold uppercase tracking-[.08em] text-muted-foreground">{{ copy.eyebrow }}</p>
      <h1 class="font-display text-display-sm font-bold">{{ copy.title }}</h1>
      <p v-if="copy.subtitle" class="text-body-sm text-muted-foreground">{{ copy.subtitle }}</p>
    </header>

    <form v-if="step === 'login'" class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <AppField label="Celular o correo" name="login-identifier" :error="identifierError">
        <AppInput id="login-identifier" v-model="identifier" icon="icon-[solar--user-rounded-linear]" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Tu celular o tu@correo.com" autofocus />
      </AppField>
      <AppButtonNext type="submit" block :loading="lookingUp" />
    </form>

    <ul v-else-if="step === 'tenant'" class="flex flex-col gap-2">
      <li v-for="option in tenantOptions" :key="option.id ?? 'central'">
        <AppListItem :title="option.title" :subtitle="option.subtitle" :icon="option.icon" icon-tone="accent" clickable class="rounded-2xl bg-card px-4" @click="chooseTenant(option.id)" />
      </li>
    </ul>

    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <div class="flex items-center gap-3 rounded-2xl bg-muted p-3">
        <span class="grid size-10 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><span class="icon-[solar--user-rounded-linear] size-5" aria-hidden="true" /></span>
        <span class="min-w-0">
          <b class="block truncate text-body-sm">{{ identifierLabel }}</b>
          <span class="block truncate text-caption text-muted-foreground">Entrando a {{ destination }}</span>
        </span>
      </div>
      <AppField label="Contraseña" name="login-password" :error="passwordError">
        <AppInputPassword id="login-password" v-model="password" autocomplete="current-password" autofocus />
      </AppField>
      <AppButton type="submit" label="Entrar" icon="icon-[solar--login-3-linear]" block :loading="isPending" />
    </form>

    <div class="flex flex-col items-center gap-3 border-t border-border pt-5 text-center">
      <p class="text-body-sm text-muted-foreground">¿Tu negocio aún no usa Cobro Fácil? Pide el registro y te creamos el acceso. Si ya lo usa, pídeselo al administrador.</p>
      <AppButtonWhatsApp :phone="accessRequest.phone" :country="accessRequest.country" :message="accessRequest.message" label="Pedir registro por WhatsApp" block />
    </div>

    <LegalConsent />
  </div>
</template>
