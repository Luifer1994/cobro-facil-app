<script setup>
import {
  AppActionPill, AppButton, AppButtonAdd, AppButtonCall, AppButtonCancel, AppButtonGroup, AppButtonHold, AppButtonIcon,
  AppButtonIconCopy, AppButtonIconWhatsApp, AppButtonSave, AppButtonWhatsApp,
  AppCashCount, AppDonut, AppHeroCard, AppInstallments, AppKeypad, AppLineChart, AppLoanStatus, AppPayCalendar, AppPayMethod,
  AppPaymentSplit, AppPlanCard, AppReceipt, AppScore, AppSettlement, AppWeekdays,
  AppAddress, AppAvatar, AppBadge, AppBarChart, AppCard, AppCountdown, AppDateTime, AppDistance, AppDivider, AppKeyValue,
  AppListItem, AppLogo, AppMark, AppMoney, AppNumber, AppPageHeader, AppPhone, AppProgress, AppSection, AppStatCard,
  AppStatusDot, AppSteps, AppTimeline, AppTrendChip,
  AppDataView,
  AppAlert, AppBanner, AppBannerPreset, AppEmptyPreset, AppEmptySearch, AppError, AppLoading, AppSpinner,
  AppField,
  AppCheckbox, AppCheckboxGroup, AppChip, AppDatePicker, AppInput, AppInputDocument, AppInputEmail, AppInputMoney, AppInputNumber,
  AppInputOtp, AppInputPassword, AppInputQuantity, AppInputSearch, AppInputTel, AppOptionCard, AppRadioGroup, AppSelect,
  AppSelectButton, AppSlider, AppSwitch, AppTextarea, AppTimePicker,
  AppAccordion, AppBreadcrumb, AppLanguageSelect, AppStepper, AppThemeToggle, AppUserMenu,
  AppActionsMenu, AppBottomSheet, AppDrawer, AppModal, AppPopover,
  AppTabs,
} from '@/components/ui'
import { MapPreview } from '@/components/map'
import {
  BREADCRUMB, CATALOG_TABS, COLLECTOR_OPTIONS, DATA_COLUMNS, DATA_ROWS, FAQS, KEY_VALUES, MAP_ME, MAP_STOPS, OVERPAY_OPTIONS,
  PAY_VISITS, PAYMENT_METHODS, PLANS, PORTFOLIO, PROFIT, RANGES, RECEIPT, ROUTE_OPTIONS, SETTLEMENT, STEPS, TIMELINE, WEEK_COLLECTION,
} from '@/modules/designSystem/constants'
import { useDesignSystemCatalog } from '@/modules/designSystem/composables'

const {
  today, tab, plan, form, amount, method, cash, layout, modalOpen, drawerOpen,
  variants, presets, iconPresets, statuses, emptyNames, actionsMenu, toast, askConfirm, openModal, openDrawer, onHoldComplete,
} = useDesignSystemCatalog()
</script>

<template>
  <AppPageHeader eyebrow="Cobro Fácil" title="Sistema de diseño" description="Los componentes App* sobre PrimeVue, con los mismos tokens en claro y oscuro. La guía completa está en docs/design-system." />

  <AppTabs v-model="tab" :tabs="CATALOG_TABS" />

  <template v-if="tab === 'brand'">
    <AppSection title="Marca" description="La C de cobro que se cierra con un chulo: cada cuota cobrada.">
      <div class="grid gap-4 md:grid-cols-3">
        <AppCard><div class="flex flex-wrap items-center gap-6"><AppLogo size="lg" /><AppMark class="h-12" /></div></AppCard>
        <AppCard tone="primary"><AppLogo variant="white" /></AppCard>
        <div class="flex items-center rounded-3xl bg-hero p-6"><AppLogo variant="white" /></div>
      </div>
    </AppSection>
    <AppSection title="Color" description="Solo tokens: los componentes nunca escriben un hex ni dark:.">
      <div class="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <div v-for="token in ['background', 'card', 'muted', 'primary', 'primary-soft', 'accent', 'accent-soft', 'hero', 'success', 'warning', 'danger', 'info']" :key="token" class="flex flex-col gap-2">
          <span class="h-16 rounded-2xl ring-1 ring-border" :style="{ background: `var(--${token})` }" />
          <span class="text-caption font-semibold">{{ token }}</span>
        </div>
      </div>
    </AppSection>
    <AppSection title="Tipografía" description="Sora para títulos y cifras; Plus Jakarta Sans para todo lo demás.">
      <AppCard>
        <div class="flex flex-col gap-3">
          <p class="font-display text-display-md font-bold">Así va el día</p>
          <p class="text-heading-lg">Cartera al día · H1</p>
          <p class="text-heading-md">Cobradores en ruta · H2</p>
          <p class="text-body">Texto de 15 px para el cuerpo de las pantallas.</p>
          <p class="text-caption uppercase tracking-[.08em] text-muted-foreground">Jueves 10 de diciembre</p>
          <AppMoney :value="2846000" size="display" class="font-display" />
        </div>
      </AppCard>
    </AppSection>
  </template>

  <template v-else-if="tab === 'buttons'">
    <AppSection title="Variantes" description="AppButton es la única base. Color y tamaño en buttonVariants.js.">
      <AppCard>
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap gap-2"><AppButton v-for="variant in variants" :key="variant" :variant="variant" :label="variant" /></div>
          <div class="flex flex-wrap items-center gap-2"><AppButton size="sm" label="Pequeño" /><AppButton label="Mediano" /><AppButton size="lg" label="Grande" /><AppButton label="Cargando" loading /><AppButton label="Inactivo" disabled /></div>
        </div>
      </AppCard>
    </AppSection>
    <AppSection title="Presets" description="Texto, ícono y variante en buttonPresets.js: <AppButtonSave />, <AppButtonCollect />…">
      <AppCard><div class="flex flex-wrap gap-2"><AppButton v-for="preset in presets" :key="preset.key" :label="preset.label" :icon="preset.icon" :icon-pos="preset.iconPos" :variant="preset.variant" /></div></AppCard>
    </AppSection>
    <AppSection title="Discos" description="AppButtonIcon con su preset: <AppButtonIconClose />, <AppButtonIconQr />…">
      <AppCard><div class="flex flex-wrap gap-2"><AppButtonIcon v-for="preset in iconPresets" :key="preset.key" :icon="preset.icon" :label="preset.label" :variant="preset.variant" /></div></AppCard>
    </AppSection>
    <AppSection title="Especiales">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppCard title="Contacto"><div class="flex flex-wrap items-center gap-2"><AppButtonCall phone="3004567890" /><AppButtonWhatsApp phone="3004567890" message="Hola" /><AppButtonIconWhatsApp phone="3004567890" /><AppButtonIconCopy text="R-000482" /></div></AppCard>
        <AppCard title="Acción en hoja y mantener presionado">
          <div class="flex flex-col gap-3">
            <AppActionPill label="Cobrar a Deimer" icon="icon-[solar--wallet-money-linear]" />
            <AppButtonHold label="Mantén para anular el pago" :duration="1500" @complete="onHoldComplete" />
          </div>
        </AppCard>
        <AppCard title="Grupo de formulario" class="xl:col-span-2"><AppButtonGroup><AppButtonCancel /><AppButtonSave /></AppButtonGroup></AppCard>
      </div>
    </AppSection>
  </template>

  <template v-else-if="tab === 'forms'">
    <AppSection title="Campos" description="AppField pone etiqueta, ayuda y error. Todos los campos miden 56 px.">
      <AppCard>
        <div class="grid gap-5 md:grid-cols-2">
          <AppField label="Nombre completo" name="ds-name" required><AppInput id="ds-name" v-model="form.name" icon="icon-[solar--user-linear]" placeholder="María Fernanda Ospino" /></AppField>
          <AppField label="¿Cuánto le prestas?" name="ds-money" hint="Pesos sin decimales."><AppInputMoney id="ds-money" v-model="form.money" /></AppField>
          <AppField label="Cédula" name="ds-doc"><AppInputDocument id="ds-doc" v-model="form.document" /></AppField>
          <AppField label="Celular" name="ds-tel"><AppInputTel id="ds-tel" v-model="form.phone" /></AppField>
          <AppField label="Correo" name="ds-email"><AppInputEmail id="ds-email" v-model="form.email" /></AppField>
          <AppField label="Contraseña" name="ds-pass" error="Mínimo 8 caracteres"><AppInputPassword id="ds-pass" v-model="form.password" strength /></AppField>
          <AppField label="Buscar" name="ds-search"><AppInputSearch id="ds-search" v-model="form.search" placeholder="Nombre, cédula o celular" /></AppField>
          <AppField label="Cuotas" name="ds-installments"><AppInputNumber id="ds-installments" v-model="form.installments" :min="1" :max="120" /></AppField>
          <AppField label="Cobrador" name="ds-collector"><AppSelect id="ds-collector" v-model="form.collector" :options="COLLECTOR_OPTIONS" placeholder="Elige un cobrador" /></AppField>
          <AppField label="Fecha" name="ds-date"><AppDatePicker id="ds-date" v-model="form.date" /></AppField>
          <AppField label="Hora de salida" name="ds-time"><AppTimePicker id="ds-time" v-model="form.time" /></AppField>
          <AppField label="Copias del recibo"><AppInputQuantity v-model="form.quantity" :min="1" :max="3" unit="copias" /></AppField>
          <AppField label="Nota" name="ds-note" class="md:col-span-2"><AppTextarea id="ds-note" v-model="form.note" :maxlength="200" /></AppField>
        </div>
      </AppCard>
    </AppSection>
    <AppSection title="Elección">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppCard title="Rango y días">
          <div class="flex flex-col gap-5">
            <AppSelectButton v-model="form.range" :options="RANGES" />
            <AppWeekdays v-model="form.offDays" />
            <div class="flex flex-wrap gap-2"><AppChip label="20 %" selected /><AppChip label="25 %" /><AppChip label="30 %" /></div>
          </div>
        </AppCard>
        <AppCard title="Interruptores y casillas">
          <div class="flex flex-col gap-4">
            <AppSwitch v-model="form.skipHolidays" label="Saltar festivos de Colombia" />
            <AppCheckbox v-model="form.remember" label="Confirmé Nequi y banco en la app" />
            <AppCheckboxGroup v-model="form.routes" name="ds-routes" :options="ROUTE_OPTIONS" />
          </div>
        </AppCard>
        <AppCard title="Radio y deslizador">
          <div class="flex flex-col gap-5">
            <AppRadioGroup v-model="form.overpay" name="ds-overpay" :options="OVERPAY_OPTIONS" />
            <AppSlider v-model="form.radius" label="Distancia máxima a la casa" :min="100" :max="1000" :step="50" unit="m" />
          </div>
        </AppCard>
        <AppCard title="Tarjetas de opción y código">
          <div class="flex flex-col gap-3">
            <AppOptionCard v-model="form.role" value="collector" title="Cobrador" description="Cobra y presta en sus rutas" icon="icon-[solar--wallet-money-linear]" />
            <AppOptionCard v-model="form.role" value="admin" title="Administrador" description="Maneja caja, rutas y usuarios" icon="icon-[solar--shield-user-linear]" />
            <AppInputOtp v-model="form.otp" :length="6" />
          </div>
        </AppCard>
      </div>
    </AppSection>
  </template>

  <template v-else-if="tab === 'data'">
    <AppSection title="Cifras">
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AppStatCard label="En la calle" value="$ 48,6 M" icon="icon-[solar--hand-money-linear]" tone="primary" :trend="4.2" />
        <AppStatCard label="Recaudado hoy" value="$ 2.846.000" icon="icon-[solar--wallet-money-linear]" :trend="-1.8" />
        <AppStatCard label="En mora" value="14" icon="icon-[solar--danger-triangle-linear]" />
        <AppStatCard label="Clientes" value="186" icon="icon-[solar--users-group-rounded-linear]" />
      </div>
    </AppSection>
    <AppSection title="Gráficos">
      <div class="grid gap-4 xl:grid-cols-3">
        <AppCard title="Cartera por estado"><AppDonut :data="PORTFOLIO" center-value="187" center-label="clientes" /></AppCard>
        <AppCard title="Recaudo de la semana"><AppBarChart :data="WEEK_COLLECTION" suffix=" M" /></AppCard>
        <AppCard title="Utilidad por mes"><AppLineChart :data="PROFIT" /></AppCard>
      </div>
    </AppSection>
    <AppSection title="Estados y detalle">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppCard title="Estados">
          <div class="flex flex-col gap-4">
            <div class="flex flex-wrap gap-2"><AppLoanStatus v-for="status in statuses" :key="status" :status="status" /></div>
            <div class="flex flex-wrap gap-2"><AppBadge label="Neutral" /><AppBadge label="Éxito" tone="success" dot /><AppBadge label="Aviso" tone="warning" dot /><AppBadge label="Peligro" tone="danger" dot /><AppBadge label="Info" tone="info" dot /><AppBadge label="Oro" tone="accent" /></div>
            <div class="flex flex-wrap items-center gap-4"><AppScore v-for="score in ['A', 'B', 'C', 'D']" :key="score" :value="score" /><AppStatusDot label="En ruta" pulse /><AppStatusDot label="Sin señal" tone="warning" /><AppTrendChip :value="4.2" text="vs. semana pasada" /></div>
          </div>
        </AppCard>
        <AppCard title="Condiciones"><AppKeyValue :items="KEY_VALUES" /></AppCard>
        <AppCard title="Personas y lugares">
          <div class="flex flex-col gap-4">
            <div class="flex items-center gap-3"><AppAvatar name="Jhon Mercado" online /><div class="min-w-0 flex-1"><b class="block">Jhon Mercado</b><span class="text-body-sm text-muted-foreground">Cobrador · Ruta Centro</span></div><AppMoney :value="920000" /></div>
            <AppPhone value="3004567890" actions />
            <AppAddress kind="home" title="Calle 12 # 8-45, El Centro" detail="Casa azul, frente a la tienda" />
            <div class="flex flex-wrap items-center gap-4"><AppDistance :meters="1800" :seconds="360" icon /><AppDateTime :value="today" format="long" /><AppNumber :value="186" unit="clientes" /></div>
          </div>
        </AppCard>
        <AppCard title="Avance y tiempo">
          <div class="flex flex-col gap-4">
            <AppProgress :value="62" label="Meta del día" />
            <AppSteps :steps="STEPS" :current="2" />
            <AppTimeline :items="TIMELINE" />
            <AppCountdown :seconds="60" ring label="Reenviar código" />
          </div>
        </AppCard>
        <AppCard title="Filas"><AppListItem title="Deimer Ospino" subtitle="Cuota de hoy $ 25.000" icon="icon-[solar--user-linear]" icon-tone="accent" clickable /><AppDivider /><AppListItem title="Ruta Centro" subtitle="32 clientes" icon="icon-[solar--routing-2-linear]" clickable /></AppCard>
      </div>
    </AppSection>
  </template>

  <template v-else-if="tab === 'cobro'">
    <AppSection title="Caja del día">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppHeroCard label="Recaudado hoy" :value="2846000" :goal="3910000" :split="[{ label: 'Falta', value: 1064000 }, { label: 'Prestado', value: 3200000 }, { label: 'Gastos', value: 96000 }]" />
        <AppCard title="Liquidación"><AppSettlement :settlement="SETTLEMENT" /></AppCard>
      </div>
    </AppSection>
    <AppSection title="Cuotas y pagos">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppCard title="Cuotas" class="xl:col-span-2"><AppInstallments :cuotas="plan.cuotas" :today="today" /></AppCard>
        <AppCard title="Teclado y reparto"><div class="flex flex-col gap-4"><AppKeypad v-model="amount" :quick="[{ label: 'Lo de hoy', value: 50000 }, { label: 'Una cuota', value: 25000 }]" /><AppPaymentSplit :cuotas="plan.cuotas" :amount="amount" :today="today" /></div></AppCard>
        <div class="flex flex-col gap-4">
          <AppCard title="Medio de pago"><AppPayMethod v-model="method" :methods="PAYMENT_METHODS" /></AppCard>
          <AppCard title="Cómo paga"><AppPayCalendar :visits="PAY_VISITS" /></AppCard>
          <AppCard title="Conteo de efectivo"><AppCashCount v-model="cash" :expected="684000" /></AppCard>
        </div>
      </div>
    </AppSection>
    <AppSection title="Recibo y planes">
      <div class="grid gap-4 xl:grid-cols-3">
        <AppCard title="Recibo"><AppReceipt :receipt="RECEIPT" /></AppCard>
        <AppPlanCard v-for="item in PLANS" :key="item.id" :plan="item" :current="item.id === 'pro'" />
      </div>
    </AppSection>
  </template>

  <template v-else-if="tab === 'lists'">
    <AppSection title="AppDataView" description="Tabla en escritorio; en celular siempre tarjetas o lista.">
      <AppDataView v-model:layout="layout" :items="DATA_ROWS" :columns="DATA_COLUMNS" :pagination="{ page: 1, limit: 10, total: DATA_ROWS.length }">
        <template #toolbar><AppInputSearch v-model="form.search" placeholder="Buscar cliente" class="w-full sm:max-w-sm" /></template>
        <template #cell-status="{ data }"><AppLoanStatus :status="data.status" /></template>
        <template #cell-saldo="{ data }"><AppMoney :value="data.saldo" /></template>
      </AppDataView>
    </AppSection>
  </template>

  <template v-else-if="tab === 'feedback'">
    <AppSection title="Avisos en línea y de sistema">
      <div class="grid gap-3 md:grid-cols-2">
        <AppAlert tone="info">La base de Jhon tiene $ 300.000.</AppAlert>
        <AppAlert tone="success">Estás a 14 m de la casa del cliente.</AppAlert>
        <AppAlert tone="warning">No pagó ayer: hoy le toca $ 50.000.</AppAlert>
        <AppAlert tone="danger">Cobro registrado a 1,2 km de la casa.</AppAlert>
        <AppBanner tone="warning" icon="icon-[solar--map-point-linear]" title="Ubicación desactivada" message="Actívala para ordenar tu ruta." class="md:col-span-2" />
        <AppBannerPreset name="offline" class="md:col-span-2" />
      </div>
    </AppSection>
    <AppSection title="Toasts">
      <AppCard><div class="flex flex-wrap gap-2"><AppButton label="Éxito" variant="soft" @click="toast('success')" /><AppButton label="Info" variant="muted" @click="toast('info')" /><AppButton label="Aviso" variant="accent" @click="toast('warn')" /><AppButton label="Error" variant="danger-soft" @click="toast('error')" /></div></AppCard>
    </AppSection>
    <AppSection title="Vacíos, errores y carga">
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AppCard v-for="name in emptyNames" :key="name"><AppEmptyPreset :name="name" /></AppCard>
        <AppCard><AppEmptySearch query="Deimer" /></AppCard>
        <AppCard><AppError /></AppCard>
        <AppCard><div class="flex flex-col gap-4"><AppSpinner /><AppLoading variant="list" :rows="3" /></div></AppCard>
      </div>
    </AppSection>
  </template>

  <template v-else-if="tab === 'overlays'">
    <AppSection title="Diálogos y paneles" description="Centrados en escritorio, hoja inferior en celular.">
      <AppCard>
        <div class="flex flex-wrap items-center gap-2">
          <AppButton label="Abrir modal" variant="secondary" @click="openModal" />
          <AppButton label="Abrir panel" variant="secondary" @click="openDrawer" />
          <AppButton label="Confirmar acción" variant="danger-soft" @click="askConfirm" />
          <AppActionsMenu :items="actionsMenu" />
          <AppPopover>
            <template #trigger="{ toggle }"><AppButtonIcon icon="icon-[solar--info-circle-linear]" label="Más información" variant="muted" @click="toggle" /></template>
            <p class="max-w-60 text-body-sm">Equivale al 20 % mensual.</p>
          </AppPopover>
        </div>
      </AppCard>
    </AppSection>
    <AppSection title="Hoja inferior"><AppBottomSheet><AppListItem title="Siguiente cobro" subtitle="Deimer Ospino · 180 m" icon="icon-[solar--map-point-linear]" icon-tone="accent" /></AppBottomSheet></AppSection>
    <AppModal v-model:visible="modalOpen" title="Recargar base" description="El dinero sale de la caja del negocio.">
      <AppField label="Valor" name="ds-reload"><AppInputMoney id="ds-reload" v-model="form.money" /></AppField>
      <template #footer><AppButtonCancel @click="modalOpen = false" /><AppButtonSave @click="modalOpen = false" /></template>
    </AppModal>
    <AppDrawer v-model:visible="drawerOpen" title="Filtros" mobile-bottom>
      <div class="flex flex-col gap-4"><AppSelectButton v-model="form.range" :options="RANGES" /><AppCheckboxGroup v-model="form.routes" name="ds-drawer-routes" :options="ROUTE_OPTIONS" /></div>
    </AppDrawer>
  </template>

  <template v-else-if="tab === 'navigation'">
    <AppSection title="Navegación">
      <div class="grid gap-4 xl:grid-cols-2">
        <AppCard title="Migas y pasos"><div class="flex flex-col gap-5"><AppBreadcrumb :items="BREADCRUMB" /><AppStepper :steps="STEPS" :current="2" /></div></AppCard>
        <AppCard title="Barra superior"><div class="flex items-center gap-2"><AppLanguageSelect /><AppThemeToggle /><AppUserMenu name="Jhon Mercado" :items="actionsMenu" /></div></AppCard>
        <AppCard title="Preguntas" class="xl:col-span-2"><AppAccordion :items="FAQS" /></AppCard>
        <AppCard title="Agregar"><AppButtonAdd label="Nuevo cliente" /></AppCard>
      </div>
    </AppSection>
  </template>

  <template v-else>
    <AppSection title="Mapa ilustrado" description="MapPreview tiene la misma API que AppMap (MapLibre): sirve en maquetas y mientras carga el mapa real.">
      <MapPreview class="h-80 overflow-hidden rounded-3xl" :stops="MAP_STOPS" :me="MAP_ME" route view-box="330 300 320 220" />
    </AppSection>
  </template>
</template>
