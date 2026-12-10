// Textos de cada paso del login: correo → negocio (si tiene varios) → contraseña.
export const LOGIN_COPY = {
  email: { eyebrow: 'Bienvenido', title: 'Entra a tu negocio', subtitle: 'Escribe tu correo y te mostramos a dónde puedes entrar.' },
  tenant: { eyebrow: 'Paso 2 de 3', title: '¿Dónde vas a trabajar hoy?', subtitle: 'Tu correo tiene acceso a más de un negocio.' },
  password: { eyebrow: 'Último paso', title: 'Escribe tu contraseña', subtitle: '' },
}

export const CENTRAL_OPTION = { id: null, title: 'Panel central', subtitle: 'Administra la plataforma', icon: 'icon-[solar--settings-linear]' }

// No hay registro público: quien no tiene acceso le escribe al dueño de la plataforma.
export const ACCESS_REQUEST = {
  phone: import.meta.env.VITE_SUPPORT_WHATSAPP || '3117952897',
  message: 'Hola, quiero registrar mi negocio en Cobro Fácil.',
}
