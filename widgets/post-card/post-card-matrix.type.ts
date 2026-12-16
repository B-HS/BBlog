export type PostCardMatrixBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl'

export type PostCardMatrixColumnCount = 1 | 2 | 3 | 4 | 5 | 6

export type PostCardMatrixColumns = Partial<Record<PostCardMatrixBreakpoint, PostCardMatrixColumnCount>>
