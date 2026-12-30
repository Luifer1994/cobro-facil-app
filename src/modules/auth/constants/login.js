import { OPERATOR_COUNTRY } from '@/lib/format'

// Textos de cada paso del login: celular o correo → negocio (si tiene varios) → contraseña.
export const LOGIN_COPY = {
  login: { eyebrow: 'Bienvenido', title: 'Entra a tu negocio', subtitle: 'Escribe tu celular o tu correo y te mostramos a dónde puedes entrar.' },
  tenant: { eyebrow: 'Paso 2 de 3', title: '¿Dónde vas a trabajar hoy?', subtitle: 'Tienes acceso a más de un negocio.' },
  password: { eyebrow: 'Último paso', title: 'Escribe tu contraseña', subtitle: '' },
}

export const CENTRAL_OPTION = { id: null, title: 'Panel central', subtitle: 'Administra la plataforma', icon: 'icon-[solar--settings-linear]' }

// No hay registro público: quien no tiene acceso le escribe al dueño de la plataforma.
export const ACCESS_REQUEST = {
  country: OPERATOR_COUNTRY,
  phone: import.meta.env.VITE_SUPPORT_WHATSAPP || '3117952897',
  message: 'Hola, quiero registrar mi negocio en Cobro Fácil.',
}
