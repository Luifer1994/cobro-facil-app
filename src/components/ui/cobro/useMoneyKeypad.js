import { computed, ref, watch } from 'vue';
import { country } from '@/lib/country';
import { money, moneyInputText, pressMoneyKey } from '@/lib/format';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const MAX_DIGITS = 9;

/** Las teclas de AppKeypad y lo que va escrito. `model` guarda el entero (50000; en centavos donde se usan). */
export function useMoneyKeypad(model) {
    const withCents = computed(() => country().money.decimals > 0);
    // Con centavos, el "000" deja su lugar al signo decimal.
    const keys = computed(() => [...DIGITS, withCents.value ? 'decimal' : '000', '0', 'del']);

    // Lo que va escrito: "12." todavía no cambia el valor. Si el valor llega de afuera (un atajo), se vuelve a armar.
    const typed = ref('');
    watch(model, (value) => {
        if (withCents.value && pressMoneyKey(typed.value, '').value !== (value || null)) typed.value = value ? moneyInputText(value) : '';
    }, { immediate: true });
    const label = computed(() => (withCents.value && typed.value ? `${country().money.symbol}\u00a0${typed.value}` : money(model.value)));

    const press = (key) => {
        if (withCents.value) {
            const next = pressMoneyKey(typed.value, key, { max: 999999999 });
            typed.value = next.text;
            model.value = next.value ?? 0;
            return;
        }
        const current = String(model.value || '');
        const next = key === 'del' ? current.slice(0, -1) : (current + key).replace(/^0+/, '');
        model.value = Number(next.slice(0, MAX_DIGITS) || 0);
    };

    return { keys, label, press };
}
