import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { createCobroDb, ENGINE_TABLES, SCHEMA_VERSION } from '@/sync/db'
import { commandMeta, dataTables, defineOfflineModule, fieldCommandTypes, isCreateCommand, offlineTables, registerOfflineModules } from '@/sync/registry'

// El esquema del celular que corresponde a SCHEMA_VERSION. Si un manifiesto cambia tablas o índices, esta prueba falla:
// sube SCHEMA_VERSION en src/sync/db/cobroDb.js y copia aquí el esquema nuevo.
const SCHEMA_SNAPSHOT = {
  version: 4,
  tables: {
    holidays: 'date',
    settings: 'id',
    routes: 'id',
    payment_methods: 'id',
    cash_sessions: 'id, status',
    clients: 'id, document_number, sync_version',
    loans: 'id, client_id, status, sync_version',
    payments: 'id, loan_id, client_id, recorded_at, sync_version',
    visits: 'id, loan_id, recorded_at, sync_version',
    visit_notes: 'id',
    expenses: 'id, recorded_at, expense_category_id, sync_version',
    expense_categories: 'id',
  },
}

describe('módulos sin señal', () => {
  it('el esquema no cambia sin subir la versión', () => {
    expect({ version: SCHEMA_VERSION, tables: offlineTables() }).toEqual(SCHEMA_SNAPSHOT)
  })

  it('cada módulo declara sus comandos: crear no se repite y el trabajo de calle prende el GPS', () => {
    expect(commandMeta('payment.create')).toMatchObject({ title: 'Pago', module: 'payments', creates: true })
    expect(isCreateCommand('client.update')).toBe(false)
    expect(isCreateCommand('loan.renew')).toBe(true)
    expect(fieldCommandTypes().sort()).toEqual(['client.create', 'client.locate', 'expense.create', 'loan.create', 'loan.renew', 'payment.create', 'payment.no_pay'])
    expect(commandMeta('nada.de.esto')).toBeNull()
  })

  it('dos módulos no pueden declarar la misma tabla', () => {
    expect(() => registerOfflineModules([defineOfflineModule({ name: 'otro', tables: { loans: 'id' } })])).toThrow(/la tabla loans/)
    expect(dataTables()).not.toContain('otro')
  })

  it('un celular con la base vieja (v3) abre la nueva sin perder lo pendiente', async () => {
    const name = 'upgrade_v3'
    const old = new Dexie(name)
    old.version(3).stores({ ...SCHEMA_SNAPSHOT.tables, ...ENGINE_TABLES })
    await old.open()
    await old.outbox.put({ id: 'C1', status: 'pending', entity_id: 'P1', type: 'payment.create' })
    await old.files.put({ id: 'F1', command_id: 'C1', field: 'evidence', blob: 'foto' })
    await old.loans.put({ id: 'L1', client_id: 'X', status: 'active', sync_version: 1 })
    old.close()

    const db = createCobroDb(name)
    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    expect(await db.outbox.get('C1')).toMatchObject({ type: 'payment.create' })
    expect(await db.files.where('command_id').equals('C1').count()).toBe(1)
    expect(await db.loans.get('L1')).toMatchObject({ status: 'active' })
    db.close()
  })
})
