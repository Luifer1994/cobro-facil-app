import { ref } from 'vue';
import { useNotify } from '@/components/ui/global';

const DONE_MS = 1500;

/** Copiar al portapapeles con su aviso (AppButtonIconCopy). `copied` queda encendido un momento para cambiar el ícono. */
export function useCopyText(props) {
    const notify = useNotify();
    const copied = ref(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(props.text);
            copied.value = true;
            notify.success(props.successMessage);
            setTimeout(() => (copied.value = false), DONE_MS);
        } catch {
            notify.error('No pudimos copiar', 'Selecciona el texto y cópialo a mano.');
        }
    };
    return { copied, copy };
}
