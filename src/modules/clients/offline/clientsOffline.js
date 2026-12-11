import { defineOfflineModule } from '@/sync/registry'

/** Tipos de comando de clientes (los mismos de CommandHandlers en el API). */
export const CLIENT_COMMANDS = { create: 'client.create', update: 'client.update', locate: 'client.locate' }

/** Clientes sin señal: bajan los de la ruta; se registran, se editan y se les marca la casa. */
export const clientsOffline = defineOfflineModule({
  name: 'clients',
  tables: { clients: 'id, document_number, sync_version' },
  commands: {
    [CLIENT_COMMANDS.create]: { title: 'Cliente nuevo', icon: 'icon-[solar--user-plus-rounded-linear]', creates: true, field: true },
    [CLIENT_COMMANDS.update]: { title: 'Cliente editado', icon: 'icon-[solar--user-id-linear]' },
    [CLIENT_COMMANDS.locate]: { title: 'Casa del cliente', icon: 'icon-[solar--map-point-linear]', field: true },
  },
})
