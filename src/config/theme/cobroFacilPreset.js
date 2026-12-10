import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// Neutros con un toque verde (papel de billete). Coinciden con styles/main.css.
const surface = {
    0: '#ffffff',
    50: '#f2f4f1',
    100: '#e8ece7',
    200: '#dfe5de',
    300: '#c9d2ca',
    400: '#93a39a',
    500: '#748479',
    600: '#5b6a62',
    700: '#34463d',
    800: '#1b2822',
    900: '#111c17',
    950: '#08110d',
};

// Esmeralda de la marca (la plata que entra). El oro vive solo en tokens (accent).
const emerald = {
    50: '#ecf8f2',
    100: '#dcf0e5',
    200: '#b6e3cc',
    300: '#84e2b8',
    400: '#4ad39a',
    500: '#2fbf85',
    600: '#159a68',
    700: '#0b6e4f',
    800: '#095c42',
    900: '#0a4a36',
    950: '#0c3a2b',
};

// Primario: esmeralda 700 en claro y 500 en oscuro. Mismo token `primary` en Tailwind.
export const cobroFacilPreset = definePreset(Aura, {
    semantic: {
        primary: emerald,
        focusRing: { width: '2px', style: 'solid', color: '{primary.color}', offset: '2px', shadow: 'none' },
        colorScheme: {
            light: {
                surface,
                primary: { color: '{primary.700}', contrastColor: '#ffffff', hoverColor: '{primary.800}', activeColor: '{primary.900}' },
                highlight: { background: '{primary.100}', focusBackground: '{primary.200}', color: '{primary.800}', focusColor: '{primary.900}' },
                text: { color: '{surface.950}', hoverColor: '{surface.950}', mutedColor: '{surface.600}', hoverMutedColor: '{surface.950}' },
                content: { background: '{surface.0}', hoverBackground: '{surface.50}', borderColor: '{surface.200}', color: '{text.color}', hoverColor: '{text.color}' },
                mask: { background: 'rgba(6,14,10,0.7)', color: '{surface.0}' },
                formField: {
                    background: '{surface.0}',
                    disabledBackground: '{surface.100}',
                    filledBackground: '{surface.100}',
                    borderColor: '{surface.500}',
                    hoverBorderColor: '{surface.600}',
                    focusBorderColor: '{primary.700}',
                    invalidBorderColor: '#c22f2b',
                    color: '{surface.950}',
                    disabledColor: '{surface.600}',
                    placeholderColor: '{surface.600}',
                    floatLabelColor: '{surface.600}',
                    iconColor: '{surface.600}',
                },
                overlay: {
                    select: { background: '{surface.0}', borderColor: '{surface.200}', color: '{text.color}' },
                    popover: { background: '{surface.0}', borderColor: '{surface.200}', color: '{text.color}' },
                    modal: { background: '{surface.0}', borderColor: '{surface.200}', color: '{text.color}' },
                },
            },
            dark: {
                surface,
                primary: { color: '{primary.500}', contrastColor: '#04140d', hoverColor: '{primary.400}', activeColor: '{primary.300}' },
                highlight: { background: '{primary.300}', focusBackground: '{primary.400}', color: '{surface.950}', focusColor: '{surface.950}' },
                text: { color: '#f4f5f7', hoverColor: '#ffffff', mutedColor: '{surface.400}', hoverMutedColor: '#f4f5f7' },
                content: { background: '{surface.900}', hoverBackground: '{surface.800}', borderColor: '#2a2e36', color: '{text.color}', hoverColor: '{text.color}' },
                mask: { background: 'rgba(6,14,10,0.8)', color: '#f4f5f7' },
                formField: {
                    background: '{surface.950}',
                    disabledBackground: '{surface.900}',
                    filledBackground: '{surface.800}',
                    borderColor: '#6b707c',
                    hoverBorderColor: '{surface.400}',
                    focusBorderColor: '{primary.300}',
                    invalidBorderColor: '#ff8f86',
                    color: '#f4f5f7',
                    disabledColor: '{surface.400}',
                    placeholderColor: '{surface.400}',
                    floatLabelColor: '{surface.400}',
                    iconColor: '{surface.400}',
                },
                overlay: {
                    select: { background: '{surface.900}', borderColor: '#2a2e36', color: '{text.color}' },
                    popover: { background: '{surface.900}', borderColor: '#2a2e36', color: '{text.color}' },
                    modal: { background: '{surface.950}', borderColor: '#2a2e36', color: '{text.color}' },
                },
            },
        },
    },
    components: {
        button: {
            root: { borderRadius: '9999px', paddingX: '1rem', paddingY: '0.5rem', gap: '0.375rem', label: { fontWeight: '600' } },
            colorScheme: {
                light: {
                    root: {
                        secondary: { background: '{surface.100}', hoverBackground: '{surface.200}', activeBackground: '{surface.300}', borderColor: 'transparent', hoverBorderColor: 'transparent', activeBorderColor: 'transparent', color: '{surface.950}', hoverColor: '{surface.950}', activeColor: '{surface.950}' },
                        danger: { background: '#d42d22', hoverBackground: '#b42318', activeBackground: '#9a1d14', borderColor: '#d42d22', hoverBorderColor: '#b42318', activeBorderColor: '#9a1d14', color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff' },
                    },
                },
                dark: {
                    root: {
                        secondary: { background: '{surface.800}', hoverBackground: '{surface.700}', activeBackground: '#434b5c', borderColor: 'transparent', hoverBorderColor: 'transparent', activeBorderColor: 'transparent', color: '#f4f5f7', hoverColor: '#ffffff', activeColor: '#ffffff' },
                        danger: { background: '#d42d22', hoverBackground: '#e0392f', activeBackground: '#b42318', borderColor: '#d42d22', hoverBorderColor: '#e0392f', activeBorderColor: '#b42318', color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff' },
                    },
                },
            },
        },
        inputtext: { root: { borderRadius: '9999px', paddingX: '1rem', paddingY: '0.5rem' } },
        password: { root: { borderRadius: '9999px' } },
        textarea: { root: { borderRadius: '18px', paddingX: '0.875rem', paddingY: '0.625rem' } },
        select: { root: { borderRadius: '9999px', paddingX: '0.875rem', paddingY: '0.3rem' }, option: { borderRadius: '10px' }, overlay: { borderRadius: '18px', shadow: 'var(--shadow-pop)' } },
        autocomplete: { root: { borderRadius: '9999px' }, overlay: { borderRadius: '18px', shadow: 'var(--shadow-pop)' }, option: { borderRadius: '10px' } },
        inputotp: { input: { width: '2.5rem' } },
        selectbutton: { root: { borderRadius: '9999px' } },
        togglebutton: { root: { borderRadius: '9999px', padding: '0.375rem 0.75rem' }, content: { borderRadius: '9999px' } },
        card: { root: { borderRadius: '20px', shadow: 'var(--shadow-card)' }, body: { padding: '1rem', gap: '0.5rem' } },
        dialog: {
            root: { borderRadius: '24px', shadow: 'var(--shadow-dock)' },
            header: { padding: '1.25rem 1.25rem 0.5rem' },
            content: { padding: '0 1.25rem 1.25rem' },
            footer: { padding: '0 1.25rem 1.25rem', gap: '0.5rem' },
            title: { fontSize: '1.125rem', fontWeight: '600' },
        },
        drawer: { root: { shadow: 'var(--shadow-dock)' }, header: { padding: '1rem' }, content: { padding: '0 1rem 1rem' } },
        tag: { root: { borderRadius: '9999px', fontSize: '0.6875rem', fontWeight: '600', padding: '0.125rem 0.5rem', gap: '0.375rem' } },
        toast: { root: { borderRadius: '20px' } },
        message: { root: { borderRadius: '16px' } },
        datatable: {
            headerCell: { background: 'transparent', color: '{text.muted.color}', borderColor: '{content.border.color}', padding: '0.5rem 0.75rem' },
            row: { background: 'transparent', hoverBackground: '{content.hover.background}', color: '{text.color}' },
            bodyCell: { borderColor: '{content.border.color}', padding: '0.625rem 0.75rem' },
        },
        paginator: { navButton: { borderRadius: '9999px' } },
        toggleswitch: { root: { width: '2.5rem', height: '1.5rem', borderRadius: '9999px' } },
        checkbox: { root: { borderRadius: '6px', width: '1.25rem', height: '1.25rem' } },
        rating: { icon: { size: '1.5rem' } },
        progressbar: { root: { height: '0.5rem', borderRadius: '9999px' } },
        tabs: { tab: { padding: '0.5rem 0', fontWeight: '600' }, tablist: { borderWidth: '0 0 1px 0' } },
    },
});
