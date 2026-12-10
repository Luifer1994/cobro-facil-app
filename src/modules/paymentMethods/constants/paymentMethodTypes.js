// Mismas claves que PaymentMethod::TYPES del API. `logo`: clases del disco con el color de marca (tokens --pay-*).
export const PAYMENT_METHOD_TYPES = {
  cash: { label: 'Efectivo', short: '$', logo: 'bg-pay-cash text-pay-cash-foreground' },
  nequi: { label: 'Nequi', short: 'N', logo: 'bg-pay-nequi text-pay-nequi-foreground' },
  bancolombia: { label: 'Bancolombia', short: 'B', logo: 'bg-pay-bancolombia text-pay-bancolombia-foreground' },
  daviplata: { label: 'Daviplata', short: 'D', logo: 'bg-pay-daviplata text-pay-daviplata-foreground' },
  breb: { label: 'Bre-B', icon: 'icon-[solar--link-round-linear]', logo: 'bg-muted text-foreground' },
  other: { label: 'Otro banco', icon: 'icon-[solar--buildings-2-linear]', logo: 'bg-muted text-foreground' },
}

// El efectivo lo crea el sistema; al agregar se elige uno de estos.
export const NEW_PAYMENT_METHOD_TYPES = ['nequi', 'bancolombia', 'daviplata', 'breb', 'other']
