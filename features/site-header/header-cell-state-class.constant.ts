export const HEADER_CELL_STATE_CLASS = {
    ACTIVE: 'bg-foreground text-background hover:bg-foreground hover:text-background',
    IDLE: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground data-[state=open]:bg-muted/60 data-[state=open]:text-foreground',
} as const
