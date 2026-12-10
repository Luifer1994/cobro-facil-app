import { useConfirm } from 'primevue/useconfirm';

// Confirmación antes de una acción destructiva. Devuelve una promesa: true si acepta.
// AppConfirmDialog (en App.vue) la dibuja: diálogo centrado en escritorio, hoja inferior en celular.
export const useConfirmDialog = () => {
    const confirmService = useConfirm();
    const confirm = ({ header = '¿Estás seguro?', message = '', acceptLabel = 'Confirmar', rejectLabel = 'Cancelar', danger = false } = {}) =>
        new Promise((resolve) => {
            confirmService.require({
                header,
                message,
                acceptProps: { label: acceptLabel, severity: danger ? 'danger' : undefined },
                rejectProps: { label: rejectLabel, severity: 'secondary' },
                accept: () => resolve(true),
                reject: () => resolve(false),
                onHide: () => resolve(false),
            });
        });
    return { confirm };
};
