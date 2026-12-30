import { computed, nextTick, ref, watch } from 'vue';
import { country } from '@/lib/country';
import { moneyInputText, readMoneyInput } from '@/lib/format';

/**
 * Lo que se escribe en AppInputMoney. `model` guarda siempre un entero: pesos (12500) o centavos donde se usan (1250).
 * `text` es lo que se ve mientras escribe con centavos ("12." todavía no cambia el valor).
 */
export function useMoneyInput(model, props) {
    const currency = computed(() => country().money);
    const withCents = computed(() => currency.value.decimals > 0);
    const limit = computed(() => props.max ?? (withCents.value ? 999999999 : 99999999));
    const text = ref('');
    let writing = false;

    watch([model, currency], ([value]) => {
        if (writing) return;
        if (withCents.value && readMoneyInput(text.value).value !== (value ?? null)) text.value = moneyInputText(value);
    }, { immediate: true });

    const type = async (event) => {
        const field = event.target;
        const raw = field.value;
        const caret = field.selectionStart ?? raw.length;
        const next = readMoneyInput(raw, { caret, typed: raw.length === text.value.length + 1, pasted: event.inputType === 'insertFromPaste', max: limit.value });
        // Primero lo escrito tal cual: si se tecleó algo que no vale ("12a"), el campo tiene que notar el cambio para repintarse.
        writing = true;
        text.value = raw;
        await nextTick();
        text.value = next.text;
        model.value = next.value;
        await nextTick();
        writing = false;
        if (document.activeElement === field) field.setSelectionRange(next.caret, next.caret);
    };
    const tidy = () => { text.value = moneyInputText(model.value); };

    return { currency, withCents, limit, text, type, tidy };
}
