# TanStack Query

Es el único estado del servidor. Cada módulo tiene una fábrica de keys y un composable por acción:

```js
export const loansKeys = { all: ['loans'], detail: (id) => ['loans', 'detail', id], list: (p) => ['loans', 'list', p] };
export const useGetLoan = (id) => useQuery({ queryKey: computed(() => loansKeys.detail(unref(id))), queryFn: () => loansRepository.getLoan(unref(id)), enabled: computed(() => !!unref(id)) });
export function useCreateLoan() {
    const qc = useQueryClient();
    return useMutation({ mutationFn: loansRepository.createLoan, onSuccess: () => qc.invalidateQueries({ queryKey: loansKeys.all }) });
}
```

## Reglas

- Invalidar por prefijo (`loansKeys.all`) después de crear, renovar o anular.
- Listados con `placeholderData: (prev) => prev` para que no parpadeen al filtrar.
- **Cobrador:** la ruta del día usa `networkMode: 'offlineFirst'`; Hoy, Mi ruta y la ficha del cliente abren sin señal.
- El panel se refresca cada 30 s (`refetchInterval`); la posición de los cobradores llega por WebSocket y solo invalida.
- Éxito y error van por `useApiSuccess` y `useApiErrors` (toast y errores 422 por campo).
