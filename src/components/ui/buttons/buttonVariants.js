// ÚNICA fuente de color y tamaño de los botones. AppButton la lee; AppButtonIcon y todos los
// botones semánticos (AppButtonSave, AppButtonIconClose…) pasan por AppButton.
// Cambia un color aquí y cambia en todos lados.
export const buttonVariants = {
    primary: { prime: {}, class: '' },
    secondary: { prime: { severity: 'secondary' }, class: '' },
    outline: { prime: { variant: 'outlined' }, class: '!border-input !text-foreground' },
    ghost: { prime: { variant: 'text' }, class: '!text-foreground' },
    danger: { prime: { severity: 'danger' }, class: '' },
    'danger-ghost': { prime: { variant: 'text' }, class: '!text-danger' },
    'danger-soft': { prime: { severity: 'secondary' }, class: '!border-danger-soft !bg-danger-soft !text-danger' },
    accent: { prime: {}, class: '!border-accent !bg-accent !text-accent-foreground hover:!brightness-95' },
    soft: { prime: { severity: 'secondary' }, class: '!border-primary-soft !bg-primary-soft !text-primary-soft-foreground' },
    card: { prime: { severity: 'secondary' }, class: '!border-card !bg-card !text-foreground hover:!bg-muted' },
    muted: { prime: { severity: 'secondary' }, class: '!border-muted !bg-muted !text-foreground hover:!bg-primary-soft' },
    light: { prime: {}, class: '!border-foreground !bg-foreground !text-background' },
    floating: { prime: { severity: 'secondary' }, class: '!border-card !bg-card !text-foreground !shadow-pop hover:!bg-muted' },
};

/** Alto del botón con texto: sm 40 · md 48 · lg 56. */
export const buttonSizes = {
    sm: '!h-10 !px-4 !text-[13px]',
    md: '!h-12 !px-5 !text-label',
    lg: '!h-14 !px-6 !text-[15px]',
};

/** Botón solo ícono (disco): sm 40 · md 48 · lg 56. */
export const iconButtonSizes = {
    sm: '!size-10 !min-w-10',
    md: '!size-12 !min-w-12',
    lg: '!size-14 !min-w-14',
};

export const iconSizeFor = { sm: 'size-[18px]', md: 'size-5', lg: 'size-6' };
