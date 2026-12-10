# PrimeVue 4

Preset propio `theme/cobrofacil-preset.js` sobre Aura: neutros con un toque verde (papel de billete) y el esmeralda como `primary` (700 en claro, 500 en oscuro). `darkModeSelector: '.dark'`; la capa `primevue` va después de `theme` y `base`.

```js
app.use(PrimeVue, {
    theme: { preset: CobroFacilPreset, options: { darkModeSelector: '.dark', cssLayer: { name: 'primevue', order: 'theme, base, primevue' } } },
    locale: { firstDayOfWeek: 1, dateFormat: 'dd/mm/yy' /* … es-CO */ },
});
```

## Wrappers App*

Las vistas nunca importan PrimeVue. Cada componente tiene su `App*` en `components/ui` que fija estilo, tamaño y accesibilidad con `pt` y tokens:

| PrimeVue | App* |
|---|---|
| Button | AppButton y todos sus presets |
| InputText / InputNumber / Password / InputOtp | AppInput, AppInputMoney, AppInputNumber, AppInputPassword, AppInputOtp |
| Select / SelectButton / AutoComplete | AppSelect, AppSelectButton, AppAutocomplete |
| ToggleSwitch / Checkbox / RadioButton | AppSwitch, AppCheckbox, AppRadioGroup, AppCheckboxGroup |
| DatePicker / Slider | AppDatePicker, AppTimePicker, AppSlider |
| Dialog / Drawer / ConfirmDialog / Popover / Menu | AppModal, AppDrawer, AppConfirmDialog, AppPopover, AppActionsMenu |
| DataTable / Paginator | AppTable, AppPaginator (dentro de AppDataView) |
| Tabs / Timeline / ProgressBar / Tag / Avatar / Toast | AppTabs, AppTimeline, AppProgress, AppBadge, AppAvatar, AppToast |

`unplugin-vue-components` con `PrimeVueResolver` importa los componentes de PrimeVue que usan los wrappers.
