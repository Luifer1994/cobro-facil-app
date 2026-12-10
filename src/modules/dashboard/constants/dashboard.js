/** Cartera por estado (AppDonut): etiqueta y color del token de gráfico. */
export const PORTFOLIO_STATES = [
  { key: 'al-dia', label: 'Al día', color: 'var(--chart-1)' },
  { key: 'atrasado', label: 'Atrasados', color: 'var(--chart-2)' },
  { key: 'mora', label: 'En mora', color: 'var(--chart-4)' },
]

/** Tono de cada aviso de "Para revisar". */
export const ALERT_TONES = {
  approval: { tone: 'accent', icon: 'icon-[solar--hand-money-linear]' },
  far: { tone: 'danger', icon: 'icon-[solar--map-point-wave-linear]' },
  offline: { tone: 'warning', icon: 'icon-[solar--cloud-x-linear]' },
}
