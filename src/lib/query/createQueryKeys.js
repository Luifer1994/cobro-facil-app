export function createQueryKeys(root, extra = () => ({})) {
  const all = [root]
  const keys = {
    all,
    lists: () => [...all, 'list'],
    list: (filters = {}) => [...all, 'list', filters],
    details: () => [...all, 'detail'],
    detail: (id) => [...all, 'detail', String(id)],
  }
  return { ...keys, ...extra(all) }
}
