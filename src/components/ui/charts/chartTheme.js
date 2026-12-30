import { country } from '@/lib/country'
import { money } from '@/lib/format'

/**
 * Tema de Chart.js desde los tokens de Cobro Fácil (--chart-1…4, --chart-idle, --chart-grid). Chart.js no entiende
 * var(): se leen resueltos y los gráficos se rearman al cambiar el tema. Mismo enfoque que Blyfast.
 * Serie: esmeralda (lo cobrado), oro (hoy / en curso), menta, rojo (mora). El rojo solo para lo que es mora.
 */
const cssVar = (name) => (typeof window === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(name).trim())

export const CHART_SERIES = Object.freeze(['--chart-1', '--chart-2', '--chart-3', '--chart-4'])

/** Resuelve un color: '#hex', 'var(--x)' o '--x'. */
export function resolveColor(value) {
  if (!value) return undefined
  if (/^(#|rgb|hsl)/.test(value)) return value
  const match = value.match(/^var\((--[^)]+)\)$/)
  return cssVar(match ? match[1] : value) || undefined
}

export function readChartTokens() {
  return {
    series: CHART_SERIES.map((token) => cssVar(token)),
    idle: cssVar('--chart-idle'),
    grid: cssVar('--chart-grid'),
    text: cssVar('--muted-foreground'),
    card: cssVar('--card'),
    border: cssVar('--border'),
    foreground: cssVar('--foreground'),
    font: cssVar('--font-body') || 'system-ui, sans-serif',
  }
}

/** Plata corta para los ejes: 1,2 M · 850 mil. */
export const shortMoney = (amount) => {
  const { units, locale } = country().money
  const value = amount / units
  if (value >= 1e6) return `${(value / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 })} M`
  return value >= 1e3 ? `${Math.round(value / 1e3)} mil` : String(value)
}

export function tooltip(t, label = (ctx) => money(ctx.parsed.y ?? ctx.parsed)) {
  return {
    backgroundColor: t.card,
    titleColor: t.text,
    bodyColor: t.foreground,
    borderColor: t.border,
    borderWidth: 1,
    padding: 10,
    cornerRadius: 14,
    displayColors: false,
    titleFont: { family: t.font, size: 11 },
    bodyFont: { family: t.font, size: 13, weight: '600' },
    callbacks: { label },
  }
}

/** Opciones comunes de barras y líneas: sin leyenda, rejilla punteada, eje en plata corta. */
export function baseOptions(t) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: { legend: { display: false }, tooltip: tooltip(t) },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: t.text, font: { family: t.font, size: 11 }, maxRotation: 0, autoSkip: true } },
      y: {
        beginAtZero: true,
        grid: { color: t.grid },
        border: { display: false, dash: [3, 5] },
        ticks: { color: t.text, font: { family: t.font, size: 11 }, maxTicksLimit: 5, callback: (value) => shortMoney(value) },
      },
    },
  }
}
