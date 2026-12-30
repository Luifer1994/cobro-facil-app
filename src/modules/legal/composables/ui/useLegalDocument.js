import { OPERATOR_COUNTRY } from '@/lib/format'
import { computed, toValue } from 'vue'
import { useReturnTo } from '@/composables/navigation'
import { LEGAL } from '@/config/legal'
import { LEGAL_DOCUMENTS } from '@/modules/legal/constants'

/** Reemplaza `{app}`, `{contact}`… con los datos de `LEGAL`. */
const fill = (text) => String(text ?? '')
  .replaceAll('{app}', LEGAL.appName)
  .replaceAll('{contact}', LEGAL.contact)
  .replaceAll('{responsible}', LEGAL.responsible)
  .replaceAll('{location}', LEGAL.location)
  .replaceAll('{site}', LEGAL.site)

const fillSection = (section) => ({
  title: fill(section.title),
  paragraphs: (section.paragraphs ?? []).map(fill),
  items: (section.items ?? []).map(fill),
  footer: section.footer ? fill(section.footer) : '',
})

/** Un documento legal con los datos de contacto ya puestos y a dónde vuelve la flecha (de donde se abrió, o al inicio). */
export const useLegalDocument = (key) => {
  const { from } = useReturnTo()
  const document = computed(() => {
    const { content } = LEGAL_DOCUMENTS[toValue(key)]
    return { title: fill(content.title), intro: fill(content.intro), sections: content.sections.map(fillSection) }
  })
  return {
    document,
    versionNote: `Versión ${LEGAL.version} · ${LEGAL.updatedAt}`,
    contact: { country: OPERATOR_COUNTRY, phone: LEGAL.whatsapp, message: 'Hola, tengo una pregunta sobre mis datos o los términos de Cobro Fácil.' },
    // Sin sesión, el inicio manda solo a entrar.
    backTo: computed(() => from.value ?? '/'),
  }
}
