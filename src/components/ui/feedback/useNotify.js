import { useToast } from 'primevue/usetoast'

export function useNotify() {
  const toast = useToast()
  const show = (severity, summary, detail, life = 3500) => toast.add({ severity, summary, detail, life })
  return {
    success: (summary, detail, life) => show('success', summary, detail, life),
    info: (summary, detail) => show('info', summary, detail),
    warn: (summary, detail, life) => show('warn', summary, detail, life),
    error: (summary, detail) => show('error', summary, detail, 5000),
  }
}
