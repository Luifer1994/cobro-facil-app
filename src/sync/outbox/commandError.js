/**
 * Un comando que el celular no deja guardar (crédito no activo, pasa el saldo, falta la foto…). `local: true` le dice a
 * useApiErrors que no es un error de red; `fields` marca los campos como lo haría un 422 del API.
 */
export class CommandError extends Error {
  constructor(message, fields = null) {
    super(message)
    this.name = 'CommandError'
    this.local = true
    this.fields = fields
  }
}
