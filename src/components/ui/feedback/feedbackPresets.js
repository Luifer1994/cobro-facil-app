import { icons } from '@/components/ui/icons';

// Única fuente de textos e íconos de los estados vacíos y avisos de sistema.
// Cambia aquí un texto o un ícono y cambia en toda la app.
export const emptyPresets = {
    search: { icon: icons.search, title: 'Sin resultados', description: 'Prueba con el nombre, el documento o el celular.' },
    loans: { icon: icons.loan, title: 'Aún no hay créditos', description: 'Crea el primero desde Nuevo crédito; las cuotas se calculan solas.' },
    'route-done': { icon: icons.trophy, title: '¡Ruta terminada!', description: 'Cobraste a todos los de hoy. Ve a Mi caja para cerrar el día.' },
    payments: { icon: icons.receipt, title: 'Sin pagos todavía', description: 'Los cobros de hoy aparecen aquí apenas se registran.' },
    notifications: { icon: icons.notifications, title: 'Todo al día', description: 'No tienes notificaciones nuevas.' },
    clients: { icon: icons.users, title: 'Aún no hay clientes', description: 'Se crean junto con su primer crédito.' },
    expenses: { icon: icons.fuel, title: 'Sin gastos hoy', description: 'Registra gasolina, almuerzo y otros gastos de la ruta.' },
};

export const bannerPresets = {
    offline: { tone: 'danger', icon: icons.offline, title: 'Sin conexión', message: 'Sigue cobrando: todo se guarda en el celular y sube solo.' },
    weakSignal: { tone: 'warning', icon: icons.offline, title: 'Señal débil', message: 'Sigue trabajando: lo que hagas se guarda en el celular y sube cuando la señal alcance.' },
    location: { tone: 'warning', icon: icons.locate, title: 'Ubicación desactivada', message: 'Actívala para ordenar tu ruta y guardar dónde cobraste.' },
    update: { tone: 'info', icon: icons.refresh, title: 'Nueva versión', message: 'Actualiza para tener lo último.' },
    verify: { tone: 'accent', icon: icons.shield, title: 'Verifica tu cuenta', message: 'Confirma tu número para empezar a cobrar.' },
};
