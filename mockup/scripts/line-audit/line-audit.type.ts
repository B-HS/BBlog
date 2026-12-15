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

export type CollectVerticalLinesOptions = {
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

export type LineAuditSummary = LineAuditOptions & {
    lineCount: number
    exceptionHits: LineExceptionHit[]
    mismatches: LineMismatch[]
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
