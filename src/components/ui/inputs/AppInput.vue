<script setup>
import { computed, useAttrs } from 'vue';

// Input "todo en uno" sobre PrimeVue: text/email/tel/search → InputText · password → Password ·
// textarea → Textarea. 40px, píldora sobre `field`. `icon` va en un disco a la izquierda (como la
// diseño); `prefix` fijo ("+57", "+593").
// Pasa `name` por $attrs para que @primevue/forms registre el campo.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    type: { type: String, default: 'text' },
    icon: { type: String, default: undefined },
    prefix: { type: String, default: undefined },
    invalid: Boolean,
    rows: { type: Number, default: 3 },
    maxlength: { type: Number, default: undefined },
    showCount: Boolean,
});
const model = defineModel();
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
// Password pone $attrs en su contenedor: sin quitar el id, la etiqueta apunta al div y no al input.
const passwordAttrs = computed(() => {
    const { id, ...rest } = attrs;
    return rest;
});
const count = computed(() => String(model.value ?? '').length);
</script>

<template>
    <div class="relative flex min-w-0 flex-col gap-1">
        <Textarea
            v-if="type === 'textarea'"
            v-bind="$attrs"
            :id="inputId"
            v-model="model"
            class="!bg-field"
            :rows="rows"
            :maxlength="maxlength"
            :invalid="invalid"
            auto-resize
            fluid
        />
        <Password
            v-else-if="type === 'password'"
            v-bind="passwordAttrs"
            v-model="model"
            :input-id="inputId"
            :invalid="invalid"
            :feedback="false"
            toggle-mask
            fluid
            :pt="{ pcInputText: { root: { class: ['!h-10 !bg-field', icon && '!pl-11'] } } }"
        />
        <InputText
            v-else
            v-bind="$attrs"
            :id="inputId"
            v-model="model"
            :type="type === 'search' ? 'search' : type"
            :maxlength="maxlength"
            :invalid="invalid"
            fluid
            :class="['!h-10 !bg-field', icon ? '!pl-11' : prefix && (prefix.length > 3 ? '!pl-15' : '!pl-13')]"
        />
        <span v-if="icon && type !== 'textarea'" class="pointer-events-none absolute left-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[icon, 'size-4']" />
        </span>
        <span
            v-if="prefix && type !== 'textarea'"
            class="pointer-events-none absolute left-1.5 top-1.5 flex h-7 items-center rounded-full bg-muted px-2 text-[13px] font-semibold text-foreground"
        >
            {{ prefix }}
        </span>
        <span v-if="showCount && maxlength" class="self-end text-caption text-muted-foreground tabular-nums">{{ count }}/{{ maxlength }}</span>
    </div>
</template>
