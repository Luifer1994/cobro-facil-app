import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import { http } from '@/lib/http'

let echo = null

const settings = () => ({
  key: import.meta.env.VITE_REVERB_APP_KEY,
  host: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
  port: Number(import.meta.env.VITE_REVERB_PORT || 8080),
  secure: import.meta.env.VITE_REVERB_SCHEME === 'https',
})

/** Firma los canales privados con el API (`auth/broadcasting`): lleva el token y el negocio como cualquier petición. */
const authorizer = (channel) => ({
  authorize: (socketId, callback) => {
    http.post('auth/broadcasting', { socket_id: socketId, channel_name: channel.name }, { withTenant: true })
      .then((envelope) => callback(null, envelope.data))
      .catch((error) => callback(error, null))
  },
})

/** Conexión única a Reverb. Sin `VITE_REVERB_APP_KEY` no hay tiempo real y la app sigue con sus consultas normales. */
export function connectRealtime() {
  if (echo) return echo
  const { key, host, port, secure } = settings()
  if (!key) return null
  window.Pusher = Pusher
  echo = new Echo({
    broadcaster: 'reverb',
    key,
    wsHost: host,
    wsPort: port,
    wssPort: port,
    forceTLS: secure,
    enabledTransports: ['ws', 'wss'],
    authorizer,
  })
  return echo
}

export function disconnectRealtime() {
  echo?.disconnect()
  echo = null
}
