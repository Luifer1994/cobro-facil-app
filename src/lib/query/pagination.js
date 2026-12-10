export function toPage(source) {
  const meta = source?.pagination ?? source?.meta ?? source ?? {}
  const perPage = Number(meta.per_page ?? 0)
  const total = Number(meta.total ?? 0)
  return {
    items: Array.isArray(source?.data) ? source.data : [],
    page: Number(meta.current_page ?? 1),
    lastPage: Number(meta.last_page ?? (perPage ? Math.max(1, Math.ceil(total / perPage)) : 1)),
    perPage,
    total,
  }
}
