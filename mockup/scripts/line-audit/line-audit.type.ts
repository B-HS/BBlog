export type VerticalLineKind = 'border-s' | 'border-e' | 'gap' | 'rule'

export type VerticalLineSegment = {
    x: number
    width: number
    top: number
    bottom: number
    reachTop: number
    reachBottom: number
    isStickyChrome: boolean
    isInScroller: boolean
    kind: VerticalLineKind
    source: string
}

export type VerticalLine = Omit<VerticalLineSegment, 'kind' | 'source'> & {
    kinds: VerticalLineKind[]
    sources: string[]
    segmentCount: number
}

export type LineAuditException = {
    name: string
    selector: string
    reason: string
}

export type LineExceptionHit = {
    name: string
    source: string
    x: number
    top: number
    bottom: number
}

export type HorizontalLineKind = 'border-t' | 'border-b' | 'gap' | 'rule'

export type HorizontalLineSegment = {
    y: number
    height: number
    left: number
    right: number
    isStickyChrome: boolean
    kind: HorizontalLineKind
    source: string
}

export type CollectStructureLinesOptions = {
    maxLineWidth: number
    viewportEdgePx: number
    adjacentTolerancePx: number
    stickyChromeSelector: string
    exceptions: readonly LineAuditException[]
}

export type LineMismatchKind = 'near' | 'double'

export type LineMismatch = {
    kind: LineMismatchKind
    dx: number
    a: VerticalLine
    b: VerticalLine
}

export type LineAuditOptions = {
    thresholdPx: number
    visibleHeightPx: number
}

export type HorizontalLine = Omit<HorizontalLineSegment, 'kind' | 'source'> & {
    kinds: HorizontalLineKind[]
    sources: string[]
    segmentCount: number
}

export type HorizontalDouble = {
    dy: number
    a: HorizontalLine
    b: HorizontalLine
}

export type VerticalLineEndSide = 'top' | 'bottom'

export type HorizontalLineEndSide = 'left' | 'right'

export type OpenLineEnd =
    | { orientation: 'vertical'; side: VerticalLineEndSide; position: number; line: VerticalLine }
    | { orientation: 'horizontal'; side: HorizontalLineEndSide; position: number; line: HorizontalLine }

export type LineAuditSummary = LineAuditOptions & {
    lineCount: number
    horizontalLineCount: number
    exceptionHits: LineExceptionHit[]
    mismatches: LineMismatch[]
    horizontalDoubles: HorizontalDouble[]
    openEnds: OpenLineEnd[]
}

export type BottomGapMeasurement = {
    viewportHeight: number
    documentHeight: number
    contentTop: number
    isScrollable: boolean
    lastContentRow: number | null
    regionTopRow: number | null
    topGapPx: number | null
    bottomGapPx: number | null
}
