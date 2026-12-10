# Arquitectura del frontend

Vue 3 en JavaScript (sin TypeScript), organizado en módulos por dominio. Es la misma arquitectura de Blyfast, Vive Plato y Voy Pa Esa: estas reglas son parte del sistema de diseño y todo el código de esta guía sale de `starter/`.

## Principios

- **Módulos por dominio.** auth, dashboard, live, routes, clients, loans, payments, collect, cash, reports, settings y platform son carpetas autónomas con `router/`, `views/`, `components/`, `composables/`, `repositories/` y `validations/`.
- **Vistas delgadas.** Una vista orquesta: llama composables y compone componentes. Sin `http`, sin reglas de validación y sin calcular cuotas a mano (eso es `lib/loan.js`).
- **TanStack Query es el único estado del servidor.** Nunca se copia data del servidor a Pinia.
- **Zod valida.** Un esquema por acción en `validations/`; el backend repite la validación.
- **Pinia solo para estado del cliente:** sesión y negocio activo (`authStore`), tema, idioma y "ocultar montos" (`uiStore`).
- **Toda la UI base envuelve a PrimeVue** y vive en `components/ui/*` con prefijo `App`. Las vistas nunca usan PrimeVue directamente.
- **Lo del cobrador funciona sin señal.** Todo lo que escribe en la calle pasa por `offline/syncQueue.js`.

## Estructura

```text
src/
├── main.js · App.vue
├── config/            env, queryClient, navigation (appNavigation del cobrador · adminNavigation con grupos)
├── lib/               http, loan (cuotas, festivos, reparto), geo (cercanía, antifraude), format (pesos sin decimales),
│                      toFormData, mockAdapter, mockData, splash
├── offline/           syncQueue (IndexedDB + Idempotency-Key) · useSyncQueue
├── styles/main.css    tokens + Tailwind 4
├── theme/             cobrofacil-preset.js (PrimeVue)
├── store/             uiStore
├── composables/       useTheme, useNotify, useApiErrors, useApiSuccess, useConfirmDialog, useFormErrors,
│                      useBreakpoint, useTimers, useCurrentPosition, useNavigation
├── plugins/           permissions (v-can), realtime (posición de cobradores por WebSocket)
├── router/            junta las rutas de los módulos + guards por permiso
├── layout/            AppLayout (cobrador), AdminLayout (dueño), AuthLayout, MapLayout, AppSideNav, AppBottomDock, AppTopbar
├── components/
│   ├── ui/            ← el sistema de diseño
│   │   ├── icons/     icons.js (registro único por significado) · AppIcon
│   │   ├── buttons/   buttonVariants.js · buttonPresets.js · AppButton (base) · AppButtonIcon · AppActionPill · AppButtonHold · AppButtonGroup
│   │   │              presets: Save, Cancel, Delete… Collect, NoPay, Renew, NewLoan, Print, CloseDay, ShowQr
│   │   │              discos: Close, Cancel, Save… Qr, Print, Route
│   │   ├── inputs/    AppInput, AppInputMoney, AppInputNumber, AppInputDocument, AppInputTel, AppInputEmail, AppInputPassword,
│   │   │              AppInputSearch, AppTextarea, AppInputQuantity, AppDatePicker, AppTimePicker, AppSlider, AppRadioGroup,
│   │   │              AppCheckboxGroup, AppSelect, AppAutocomplete, AppInputOtp, AppSwitch, AppCheckbox, AppSelectButton,
│   │   │              AppOptionCard, AppChip, AppPhotoUpload
│   │   ├── forms/     AppForm, AppField
│   │   ├── display/   AppCard, AppBadge, AppAvatar, AppMark, AppLogo, AppStatCard, AppTrendChip, AppTimeline, AppSteps,
│   │   │              AppProgress, AppListItem, AppPageHeader, AppDivider, AppBarChart, AppMoney, AppNumber, AppDistance,
│   │   │              AppDateTime, AppPhone, AppKeyValue, AppAddress, AppSection, AppStatusDot, AppCountdown
│   │   ├── cobro/     loanStatus.js · AppHeroCard, AppInstallments, AppKeypad, AppPaymentSplit, AppPayMethod, AppSettlement,
│   │   │              AppCashCount, AppLoanStatus, AppScore, AppWeekdays, AppSyncPill, AppPayCalendar, AppDonut,
│   │   │              AppLineChart, AppPlanCard, AppReceipt, AppQrCard
│   │   ├── feedback/  feedbackPresets.js · AppAlert, AppBanner, AppBannerPreset, AppOfflineBanner, AppToast, AppEmpty,
│   │   │              AppEmptyPreset, AppEmptySearch, AppError, AppLoading, AppSkeleton, AppSpinner
│   │   ├── overlays/  AppModal, AppDrawer, AppConfirmDialog, AppBottomSheet, AppPopover, AppActionsMenu
│   │   ├── data/      AppDataView, AppTable, AppPaginator, AppViewToggle, AppSortSelect, AppInfiniteScroll
│   │   ├── navigation/ AppThemeToggle, AppLanguageSelect, AppUserMenu, AppStepper, AppBreadcrumb, AppAccordion
│   │   └── tabs/      AppTabs
│   └── map/           AppMap (MapLibre) · MapPreview + mapScene (misma API) · AppLocationPicker
├── modules/<módulo>/  router · views · components (SIN prefijo App) · composables · repositories · validations
└── views/             DesignSystemView (/design-system), NotFoundView
```

## Reglas de código

- Imports siempre con alias `@`, nunca relativos; cada carpeta tiene su `index.js`.
- Los `App*` llevan `defineOptions({ inheritAttrs: false })` cuando envuelven otro componente, `v-bind="$attrs"` y reenvían los slots.
- Un componente de negocio va en `modules/<módulo>/components` y SIN prefijo `App` (`RouteFormModal`, `NoPaymentModal`, `PlanPicker`).
- Si algo de UI se repite en dos módulos, sube a `components/ui/` con prefijo `App` y su página en el sistema de diseño.
- Textos, íconos y colores de estados viven en UN archivo: `buttonPresets.js`, `icons.js`, `feedbackPresets.js`, `loanStatus.js`.
