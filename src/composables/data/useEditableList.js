/**
 * Agregar, quitar y cambiar filas de una lista dentro de un formulario (cargos, partes de una entrega…).
 * `list`: ref o computed escribible con el arreglo. Siempre reemplaza el arreglo para que el formulario lo note.
 */
export const useEditableList = (list) => ({
  add: (item) => { list.value = [...(list.value ?? []), item] },
  remove: (index) => { list.value = (list.value ?? []).filter((_, position) => position !== index) },
  update: (index, patch) => { list.value = (list.value ?? []).map((item, position) => (position === index ? { ...item, ...patch } : item)) },
})
