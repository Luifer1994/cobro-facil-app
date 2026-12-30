<script setup>
import { AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppWeekdays } from '@/components/ui/cobro'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckboxGroup, AppInputMoney, AppInputNumber, AppRadioGroup, AppSelectButton, AppTimePicker } from '@/components/ui/inputs'
import { LoanChargeList } from '@/modules/loans/components'
import { SettingsInterestOptions, SettingsSwitchRow } from '@/modules/settings/components'
import { useSettingsForm } from '@/modules/settings/composables'
import { holidaysWord } from '@/lib/country'

const {
  loading, canEdit, interestOptions, defaultInterest, newInterest, canAddInterest, addInterest, removeInterest,
  collectorsCanChangeInterest, showMonthlyRate, offDays, skipHolidays, holidays, frequencies, rounding,
  overpaymentMode, overdueAfter, lateFee, geofenceAlert, geofenceMeters, liveTracking, routeStartsAt, routeEndsAt,
  voidRequiresApproval, offlineMode, whatsappReminders, frequencyOptions, roundingOptions, overpaymentOptions,
  chargeItems, chargeTypeOptions, canAddCharge, chargesError, addCharge, removeCharge, updateCharge, roundingHint,
  error, saving, save,
} = useSettingsForm()
</script>

<template>
  <AppPageHeader eyebrow="Ajustes" title="Configuración del negocio" description="Las reglas con las que se calculan los créditos y se controla la calle." />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <fieldset :disabled="!canEdit" class="grid min-w-0 gap-4 xl:grid-cols-2">
      <AppCard title="Interés" subtitle="Opciones que ve el cobrador al prestar. La marcada con estrella es la sugerida.">
        <div class="flex flex-col gap-2">
          <AppField name="settings-new-interest" :error="error('interest_options') || error('default_interest')">
            <SettingsInterestOptions v-model:selected="defaultInterest" v-model:draft="newInterest" :options="interestOptions" :can-add="canAddInterest && canEdit" @add="addInterest" @remove="removeInterest" />
          </AppField>
          <div class="divide-y divide-border">
            <SettingsSwitchRow v-model="collectorsCanChangeInterest" name="settings-collectors-interest" title="Los cobradores pueden cambiar el interés" description="Si lo apagas, solo usan el sugerido. También se puede ajustar por usuario." />
            <SettingsSwitchRow v-model="showMonthlyRate" name="settings-monthly-rate" title="Mostrar la tasa mensual" description="Muestra al cliente cuánto equivale al mes." />
          </div>
        </div>
      </AppCard>

      <AppCard title="Días de cobro" subtitle="Toca un día para marcarlo sin cobro. Las cuotas se corren al siguiente día hábil.">
        <div class="flex flex-col gap-4">
          <AppField name="settings-off-days" :error="error('off_days')">
            <AppWeekdays v-model="offDays" />
          </AppField>
          <SettingsSwitchRow v-model="skipHolidays" name="settings-holidays" :title="`No cobrar en ${holidaysWord()}`" :description="holidays.length ? `Próximos: ${holidays.join(', ')}` : undefined" />
          <AppField label="Frecuencias permitidas" name="settings-frequencies" :error="error('frequencies')">
            <AppCheckboxGroup v-model="frequencies" :options="frequencyOptions" name="settings-frequencies" :columns="2" />
          </AppField>
          <AppField label="Redondear las cuotas a" name="settings-rounding" :hint="roundingHint" :error="error('rounding')">
            <AppSelectButton v-model="rounding" :options="roundingOptions" />
          </AppField>
        </div>
      </AppCard>

      <AppCard title="Cargos al prestar" subtitle="Seguro, papelería… Se descuentan de lo que se entrega; el cliente debe el préstamo completo. También se cobran al renovar.">
        <AppField name="settings-charges" :error="chargesError">
          <LoanChargeList
            :items="chargeItems"
            :type-options="chargeTypeOptions"
            :editable="canEdit"
            renamable
            :can-add="canAddCharge"
            id-prefix="settings-charge"
            empty-text="Sin cargos: se entrega el préstamo completo."
            @add="addCharge"
            @remove="removeCharge"
            @update="updateCharge"
          />
        </AppField>
      </AppCard>

      <AppCard title="Abonos y atrasos" subtitle="Qué pasa cuando el cliente paga de más o se atrasa.">
        <div class="flex flex-col gap-4">
          <AppField label="Si paga de más" name="settings-overpayment" :error="error('overpayment_mode')">
            <AppRadioGroup v-model="overpaymentMode" :options="overpaymentOptions" name="settings-overpayment" />
          </AppField>
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="En mora después de" name="settings-overdue" hint="Cuotas sin pagar." :error="error('overdue_after')">
              <AppInputNumber id="settings-overdue" v-model="overdueAfter" suffix=" cuotas" :min="1" :max="30" />
            </AppField>
            <AppField label="Recargo por atraso" name="settings-late-fee" hint="Vacío si no cobras recargo." :error="error('late_fee')">
              <AppInputMoney id="settings-late-fee" v-model="lateFee" />
            </AppField>
          </div>
        </div>
      </AppCard>

      <AppCard title="Control de la calle" subtitle="Seguridad del dinero y del equipo de cobro.">
        <div class="flex flex-col gap-2">
          <div class="divide-y divide-border">
            <SettingsSwitchRow v-model="geofenceAlert" name="settings-geofence" title="Avisar si cobra lejos del cliente" description="Compara el GPS del cobro con la dirección del cliente." />
            <AppField v-if="geofenceAlert" label="Distancia máxima" name="settings-geofence-meters" class="py-3" :error="error('geofence_meters')">
              <AppInputNumber id="settings-geofence-meters" v-model="geofenceMeters" suffix=" m" :min="50" :max="5000" />
            </AppField>
            <SettingsSwitchRow v-model="liveTracking" name="settings-live" title="Ubicación en vivo del cobrador" description="Solo durante el horario de ruta." />
            <div v-if="liveTracking" class="grid gap-4 py-3 sm:grid-cols-2">
              <AppField label="Empieza" name="settings-starts" :error="error('route_starts_at')">
                <AppTimePicker id="settings-starts" v-model="routeStartsAt" />
              </AppField>
              <AppField label="Termina" name="settings-ends" :error="error('route_ends_at')">
                <AppTimePicker id="settings-ends" v-model="routeEndsAt" />
              </AppField>
            </div>
            <SettingsSwitchRow v-model="voidRequiresApproval" name="settings-void" title="Anular un pago pide aprobación" description="El supervisor o el dueño la aprueba." />
            <SettingsSwitchRow v-model="offlineMode" name="settings-offline" title="Cobrar sin señal" description="Guarda en el celular y sincroniza al volver la señal." />
            <SettingsSwitchRow v-model="whatsappReminders" name="settings-whatsapp" title="Recordatorios por WhatsApp" description="Mensaje al cliente el día de la cuota." />
          </div>
        </div>
      </AppCard>
    </fieldset>

    <AppButtonGroup v-if="canEdit">
      <AppButtonSave type="submit" label="Guardar configuración" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
