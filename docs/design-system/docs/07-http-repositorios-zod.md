# HTTP, repositorios y Zod

- `lib/http.js` es la ÚNICA instancia de axios. Pone el token, desanida el envelope `{ success, message, data, meta? }` (llega `data`, o `{ items, meta }` en listados) y maneja el 401 con un solo reintento.
- Los **repositorios** son el único lugar que usa `http`: `loansRepository.getLoan(id)`, `collectRepository.pay(loanId, payload)`.
- Con `VITE_USE_MOCK=true` responde `lib/mockAdapter.js` con los mismos datos del prototipo; con `false` nada más cambia.
- **Sin señal:** `collectRepository` intenta enviar y, si no hay red, guarda en `offline/syncQueue` y devuelve `{ queued: true }`. La vista dice "Pago guardado en el celular · se sube solo".

## Zod

Un esquema por acción en `modules/<módulo>/validations`: `newLoanSchema`, `renewLoanSchema`, `userSchema`, `settingsSchema`, `routeSchema`, `expenseSchema`, `rechargeSchema`. `toFieldErrors(result)` devuelve `{ campo: [mensaje] }`, la forma del 422 del backend, para que `AppField` muestre los dos igual.

Mensajes concretos: "Escribe un celular de 10 dígitos que empiece por 3", "La cédula debe tener entre 6 y 10 dígitos".
