import { useToast } from 'primevue/usetoast';

// Abstracción de notificaciones: el único punto a cambiar si cambia el mecanismo.
// AppToast (montado en App.vue) las dibuja con los tokens del sistema.
export const useNotify = () => {
    const toast = useToast();
    const push = (severity, summary, detail, life) => toast.add({ severity, summary, detail, life });
    return {
        success: (summary, detail) => push('success', summary, detail, 3200),
        error: (summary, detail) => push('error', summary, detail, 5000),
        info: (summary, detail) => push('info', summary, detail, 3200),
        warn: (summary, detail) => push('warn', summary, detail, 4000),
    };
};
