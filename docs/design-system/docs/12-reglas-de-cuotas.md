# Reglas de cuotas (src/lib/loan.js)

Primera versión: **crédito de cuota fija**. El celular calcula para mostrar y para trabajar sin señal; el backend repite el cálculo al guardar.

1. `total = monto × (1 + interés)`. Ej.: $ 1.000.000 al 20 % = $ 1.200.000.
2. Cuota = total ÷ número de cuotas, redondeada hacia arriba a $ 100, $ 500 o $ 1.000. La última ajusta la diferencia.
3. Fechas según la frecuencia (diaria, semanal, quincenal, mensual o cada N días). Si cae en un día sin cobro (p. ej. domingo) o en un festivo de Colombia, pasa al siguiente día hábil.
4. Festivos: fijos (1 ene, 1 may, 20 jul, 7 ago, 8 dic, 25 dic), Jueves y Viernes Santo, y los que la Ley Emiliani traslada al lunes (Reyes, San José, San Pedro, Asunción, Raza, Todos los Santos, Cartagena, Ascensión, Corpus, Sagrado Corazón). Se calculan con la Pascua: sirven para cualquier año.

```js
import { schedule, status, apply } from '@/lib/loan';
const plan = schedule({ monto: 1000000, tasa: 20, cuotas: 24, frecuencia: 'diario', inicio: '2026-12-10', offDays: [0] });
// plan.total 1.200.000 · plan.valorCuota 50.000 · plan.saltos [{ fecha: '2026-12-13', motivo: 'Día sin cobro' }, …]
```

## Cobrar hoy

`status(cuotas, hoy).aCobrarHoy` = cuotas vencidas sin pagar + la de hoy. Con una vencida la interfaz dice **Doble**; con más, "N cuotas". Desde 3 vencidas (configurable) el crédito pasa a **En mora**.

## Reparto de un pago

`apply(cuotas, valor, hoy)` reparte en orden: atrasadas (de la más vieja a la más nueva) → hoy → abono a las siguientes. Si sobra después de la última cuota, el crédito queda pagado y se avisa.

Ej.: cuota de $ 25.000, debe 1 atrasada, paga $ 60.000 → $ 25.000 atrasada + $ 25.000 hoy + $ 10.000 de abono (mañana debe $ 15.000).

## Renovación

Se escribe la plata nueva: plata nueva + saldo del anterior = crédito nuevo. Se entrega la plata nueva menos los cargos y el anterior queda "Renovado".

## Próximas versiones

- Interés sobre saldo (paga interés y abona a capital, como un banco).
- Solo interés (interés fijo cada periodo hasta devolver el capital).

Ya aparecen como "Pronto" en Nuevo crédito.
