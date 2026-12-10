import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

export const appPreset = definePreset(Aura, {
  primitive: {
    borderRadius: { none: '0', xs: '4px', sm: '8px', md: '12px', lg: '14px', xl: '18px' },
  },
  semantic: {
    primary: {
      50: '{teal.50}',
      100: '{teal.100}',
      200: '{teal.200}',
      300: '{teal.300}',
      400: '{teal.400}',
      500: '{teal.500}',
      600: '{teal.600}',
      700: '{teal.700}',
      800: '{teal.800}',
      900: '{teal.900}',
      950: '{teal.950}',
    },
    formField: {
      paddingX: '0.85rem',
      paddingY: '0.68rem',
      borderRadius: '{border.radius.md}',
      focusRing: { width: '3px', style: 'solid', color: 'color-mix(in srgb, {primary.500} 22%, transparent)', offset: '0', shadow: 'none' },
    },
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff',
          50: '{slate.50}',
          100: '{slate.100}',
          200: '{slate.200}',
          300: '{slate.300}',
          400: '{slate.400}',
          500: '{slate.500}',
          600: '{slate.600}',
          700: '{slate.700}',
          800: '{slate.800}',
          900: '{slate.900}',
          950: '{slate.950}',
        },
        primary: { color: '{primary.600}', contrastColor: '#ffffff', hoverColor: '{primary.700}', activeColor: '{primary.800}' },
        formField: { background: '#ffffff', borderColor: '{surface.200}', hoverBorderColor: '{surface.300}', focusBorderColor: '{primary.500}' },
      },
      dark: {
        surface: {
          0: '#ffffff',
          50: '#e8eff1',
          100: '#c9d6d9',
          200: '#9db0b5',
          300: '#6f8287',
          400: '#4b5c61',
          500: '#33434a',
          600: '#26343a',
          700: '#1d292e',
          800: '#172024',
          900: '#11181b',
          950: '#0b1012',
        },
        primary: { color: '{primary.400}', contrastColor: '#04211e', hoverColor: '{primary.300}', activeColor: '{primary.200}' },
        formField: { background: '{surface.900}', borderColor: '{surface.600}', hoverBorderColor: '{surface.500}', focusBorderColor: '{primary.400}' },
      },
    },
  },
})
