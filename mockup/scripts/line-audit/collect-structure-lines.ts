import type {
    CollectStructureLinesOptions,
    HorizontalLineKind,
    HorizontalLineSegment,
    LineExceptionHit,
    VerticalLineKind,
    VerticalLineSegment,
} from './line-audit.type'

type GapEdge = 'top' | 'right' | 'bottom' | 'left'

type LineEntry =
    | { type: 'vertical'; segment: VerticalLineSegment }
    | { type: 'horizontal'; segment: HorizontalLineSegment }
    | { type: 'exception'; hit: LineExceptionHit }

/**
 * Collects the structure lines painted on the current page, vertical and horizontal. Runs inside the browser through `page.evaluate`,
 * so it must not reference anything outside its own body. Lines come from one-sided inline borders (vertical) and block borders
 * (horizontal), hairline gaps of grid and flex containers whose background shows between opaque children, and filled elements no wider
 * (or no taller) than a line. Four-sided boxes, everything inside them, fixed overlays and the parts cut away by an overflow ancestor
 * are left out; vertical lines that sit on the viewport edge are left out too.
 * @param options - line width limit, viewport edge margin, adjacency tolerance, sticky chrome selector and registered exceptions
 */
export const collectStructureLines = ({
    maxLineWidth,
    viewportEdgePx,
    adjacentTolerancePx,
    stickyChromeSelector,
    exceptions,
}: CollectStructureLinesOptions) => {
    const LAYOUT_CLASS_PATTERN = /^(?:[a-z0-9-]+:)*-?(?:w-|min-w-|max-w-|basis-|col-|grid-cols|flex-1|border-[sexlrtby]|gap-px|w-px|h-px|bg-border)/
    const SLASH_ALPHA_PATTERN = /\/\s*([\d.]+)(%?)\s*\)$/
    const RGBA_ALPHA_PATTERN = /^rgba\((?:[^,]+,){3}\s*([\d.]+)\s*\)$/
    const MAX_SHOWN_CLASSES = 4
    const MAX_LABEL_LENGTH = 24
    const MIN_OVERLAP_PX = 1
    const MAX_SURFACE_DEPTH = 3
    const CLIPPING_OVERFLOWS = new Set(['hidden', 'clip', 'auto', 'scroll'])
    const SCROLLING_OVERFLOWS = new Set(['auto', 'scroll'])
    const ITEM_CONTAINER_DISPLAYS = new Set(['grid', 'inline-grid', 'flex', 'inline-flex'])
    const OUT_OF_FLOW_POSITIONS = new Set(['absolute', 'fixed'])
    const HIDDEN_BORDER_STYLES = new Set(['none', 'hidden'])
    const SIDES = ['top', 'right', 'bottom', 'left'] as const
    const VISIBILITY_OPTIONS = { opacityProperty: true, visibilityProperty: true }

    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const viewportWidth = document.documentElement.clientWidth
    const styles = new Map<Element, CSSStyleDeclaration>()
    const boxes = new Map<Element, boolean>()

    const readStyle = (element: Element) => {
        const cached = styles.get(element)

        if (cached) return cached

        const style = getComputedStyle(element)

        styles.set(element, style)

        return style
    }

    const readAlpha = (color: string) => {
        if (color === 'transparent') return 0

        const slashAlpha = SLASH_ALPHA_PATTERN.exec(color)

        if (slashAlpha) return Number(slashAlpha[1]) / (slashAlpha[2] === '%' ? 100 : 1)

        const rgbaAlpha = RGBA_ALPHA_PATTERN.exec(color)

        return rgbaAlpha ? Number(rgbaAlpha[1]) : 1
    }

    const readBorderWidth = (style: CSSStyleDeclaration, side: (typeof SIDES)[number]) => {
        const width = Number.parseFloat(style.getPropertyValue(`border-${side}-width`))
        const isPainted =
            width > 0 &&
            !HIDDEN_BORDER_STYLES.has(style.getPropertyValue(`border-${side}-style`)) &&
            readAlpha(style.getPropertyValue(`border-${side}-color`)) > 0

        return isPainted ? width : 0
    }

    const isBox = (element: Element) => {
        const cached = boxes.get(element)

        if (cached !== undefined) return cached

        const style = readStyle(element)
        const result = SIDES.every((side) => readBorderWidth(style, side) > 0)

        boxes.set(element, result)

        return result
    }

    const readLabel = (element: Element) => {
        const ariaLabel = element.getAttribute('aria-label')
        const href = element instanceof HTMLAnchorElement ? element.getAttribute('href') : null

        if (ariaLabel && ariaLabel.length <= MAX_LABEL_LENGTH) return `[aria-label=${ariaLabel}]`

        return href && href.length <= MAX_LABEL_LENGTH ? `[href=${href}]` : ''
    }

    const describe = (element: Element) => {
        const slot = element.getAttribute('data-slot')
        const classes = Array.from(element.classList)
        const layoutClasses = classes.filter((name) => LAYOUT_CLASS_PATTERN.test(name))
        const shownClasses = (layoutClasses.length > 0 ? layoutClasses : classes).slice(0, MAX_SHOWN_CLASSES)
        const own = [
            element.tagName.toLowerCase(),
            element.id ? `#${element.id}` : '',
            slot ? `[data-slot=${slot}]` : '',
            readLabel(element),
            shownClasses.length > 0 ? `.${shownClasses.join('.')}` : '',
        ].join('')

        if (slot) return own

        const slotted = element.parentElement?.closest('[data-slot]')

        return slotted ? `${own} in [data-slot=${slotted.getAttribute('data-slot')}]` : own
    }

    const readContext = (element: Element, isInsideElement: boolean) => {
        const clip = { left: 0, right: viewportWidth, top: -Infinity, bottom: Infinity }
        const chrome = element.closest(stickyChromeSelector)
        const isStickyChrome = chrome !== null && readStyle(chrome).position === 'sticky'
        let reach: { top: number; bottom: number } | null = null
        let isInScroller = false

        for (let current: Element | null = element; current && current !== document.documentElement; current = current.parentElement) {
            const style = readStyle(current)
            const isAncestor = current !== element || isInsideElement

            if (style.position === 'fixed') return null
            if (isAncestor && isBox(current)) return null

            if (!isStickyChrome && reach === null && style.position === 'sticky' && current.parentElement) {
                const parentRect = current.parentElement.getBoundingClientRect()

                reach = { top: parentRect.top + scrollY, bottom: parentRect.bottom + scrollY }
            }

            if (isAncestor && (CLIPPING_OVERFLOWS.has(style.overflowX) || CLIPPING_OVERFLOWS.has(style.overflowY))) {
                const rect = current.getBoundingClientRect()

                if (CLIPPING_OVERFLOWS.has(style.overflowX)) {
                    clip.left = Math.max(clip.left, rect.left + readBorderWidth(style, 'left'))
                    clip.right = Math.min(clip.right, rect.right - readBorderWidth(style, 'right'))
                    isInScroller = isInScroller || (SCROLLING_OVERFLOWS.has(style.overflowX) && current.scrollWidth > current.clientWidth)
                }
                if (CLIPPING_OVERFLOWS.has(style.overflowY)) {
                    clip.top = Math.max(clip.top, rect.top + readBorderWidth(style, 'top'))
                    clip.bottom = Math.min(clip.bottom, rect.bottom - readBorderWidth(style, 'bottom'))
                }
            }
        }

        return { clip, reach, isInScroller, isStickyChrome }
    }

    const findException = (elements: readonly Element[]) =>
        exceptions.find((exception) => elements.some((element) => element.closest(exception.selector) !== null))

    const toVerticalEntries = (
        line: { kind: VerticalLineKind; x: number; width: number; top: number; bottom: number; source: string },
        owner: Element,
        related: readonly Element[],
        isInsideElement: boolean,
    ): LineEntry[] => {
        if (!owner.checkVisibility(VISIBILITY_OPTIONS)) return []

        const context = readContext(owner, isInsideElement)

        if (!context) return []

        const { clip } = context
        const top = Math.max(line.top, clip.top)
        const bottom = Math.min(line.bottom, clip.bottom)
        const isClipped = line.x + line.width <= clip.left || line.x >= clip.right || bottom - top < MIN_OVERLAP_PX
        const isOnViewportEdge = line.x < viewportEdgePx || line.x + line.width > viewportWidth - viewportEdgePx

        if (isClipped || isOnViewportEdge) return []

        const exception = findException([owner, ...related])
        const documentTop = top + scrollY
        const documentBottom = bottom + scrollY

        if (exception) {
            return [
                {
                    type: 'exception',
                    hit: { name: exception.name, source: line.source, x: line.x + scrollX, top: documentTop, bottom: documentBottom },
                },
            ]
        }

        return [
            {
                type: 'vertical',
                segment: {
                    kind: line.kind,
                    x: line.x + scrollX,
                    width: line.width,
                    top: documentTop,
                    bottom: documentBottom,
                    reachTop: Math.min(documentTop, context.reach?.top ?? documentTop),
                    reachBottom: Math.max(documentBottom, context.reach?.bottom ?? documentBottom),
                    isStickyChrome: context.isStickyChrome,
                    isInScroller: context.isInScroller,
                    source: line.source,
                },
            },
        ]
    }

    const toHorizontalEntries = (
        line: { kind: HorizontalLineKind; y: number; height: number; left: number; right: number; source: string },
        owner: Element,
        related: readonly Element[],
        isInsideElement: boolean,
    ): LineEntry[] => {
        if (!owner.checkVisibility(VISIBILITY_OPTIONS)) return []

        const context = readContext(owner, isInsideElement)

        if (!context) return []

        const { clip } = context
        const left = Math.max(line.left, clip.left)
        const right = Math.min(line.right, clip.right)
        const isClipped = line.y + line.height <= clip.top || line.y >= clip.bottom || right - left < MIN_OVERLAP_PX

        if (isClipped || findException([owner, ...related])) return []

        return [
            {
                type: 'horizontal',
                segment: {
                    kind: line.kind,
                    y: line.y + scrollY,
                    height: line.height,
                    left: left + scrollX,
                    right: right + scrollX,
                    isStickyChrome: context.isStickyChrome,
                    source: line.source,
                },
            },
        ]
    }

    const readItems = (container: Element): Element[] =>
        Array.from(container.children).flatMap((child) => {
            const style = readStyle(child)

            if (style.display === 'contents') return readItems(child)
            if (style.display === 'none' || OUT_OF_FLOW_POSITIONS.has(style.position)) return []

            return [child]
        })

    const readBackdrop = (element: Element) => {
        for (let current: Element | null = element; current; current = current.parentElement) {
            const color = readStyle(current).backgroundColor

            if (readAlpha(color) > 0) return color
        }

        return 'canvas'
    }

    const readEdgeSurface = (element: Element, edge: GapEdge, backdrop: string, depth: number): string | null => {
        const ownColor = readStyle(element).backgroundColor

        if (readAlpha(ownColor) > 0 && ownColor !== backdrop) return ownColor
        if (depth >= MAX_SURFACE_DEPTH) return null

        const rect = element.getBoundingClientRect()

        return (
            readItems(element)
                .filter((child) => Math.abs(child.getBoundingClientRect()[edge] - rect[edge]) <= adjacentTolerancePx)
                .map((child) => readEdgeSurface(child, edge, backdrop, depth + 1))
                .find((color) => color !== null) ?? null
        )
    }

    const readGapEntries = (container: Element, columnGap: number, rowGap: number) => {
        const items = readItems(container)
            .map((item) => ({ item, rect: item.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width > 0 && rect.height > 0)
        const backdrop = readBackdrop(container)
        const isShowingGap = (before: (typeof items)[number], after: (typeof items)[number], axis: 'column' | 'row') =>
            readEdgeSurface(before.item, axis === 'column' ? 'right' : 'bottom', backdrop, 0) !== null ||
            readEdgeSurface(after.item, axis === 'column' ? 'left' : 'top', backdrop, 0) !== null
        const columnEntries =
            columnGap > 0 && columnGap <= maxLineWidth
                ? items.flatMap((before) =>
                      items
                          .filter(
                              (after) =>
                                  after !== before &&
                                  Math.abs(after.rect.left - (before.rect.right + columnGap)) <= adjacentTolerancePx &&
                                  Math.min(before.rect.bottom, after.rect.bottom) - Math.max(before.rect.top, after.rect.top) > MIN_OVERLAP_PX &&
                                  isShowingGap(before, after, 'column'),
                          )
                          .flatMap((after) =>
                              toVerticalEntries(
                                  {
                                      kind: 'gap',
                                      x: before.rect.right,
                                      width: columnGap,
                                      top: Math.max(before.rect.top, after.rect.top),
                                      bottom: Math.min(before.rect.bottom, after.rect.bottom),
                                      source: `${describe(container)} gap after ${describe(before.item)}`,
                                  },
                                  container,
                                  [before.item, after.item],
                                  true,
                              ),
                          ),
                  )
                : []
        const rowEntries =
            rowGap > 0 && rowGap <= maxLineWidth
                ? items.flatMap((before) =>
                      items
                          .filter(
                              (after) =>
                                  after !== before &&
                                  Math.abs(after.rect.top - (before.rect.bottom + rowGap)) <= adjacentTolerancePx &&
                                  Math.min(before.rect.right, after.rect.right) - Math.max(before.rect.left, after.rect.left) > MIN_OVERLAP_PX &&
                                  isShowingGap(before, after, 'row'),
                          )
                          .flatMap((after) =>
                              toHorizontalEntries(
                                  {
                                      kind: 'gap',
                                      y: before.rect.bottom,
                                      height: rowGap,
                                      left: Math.max(before.rect.left, after.rect.left),
                                      right: Math.min(before.rect.right, after.rect.right),
                                      source: `${describe(container)} gap below ${describe(before.item)}`,
                                  },
                                  container,
                                  [before.item, after.item],
                                  true,
                              ),
                          ),
                  )
                : []

        return [...columnEntries, ...rowEntries]
    }

    const readElementEntries = (element: Element): LineEntry[] => {
        if (element instanceof SVGElement) return []

        const style = readStyle(element)

        if (style.display === 'none' || style.display === 'contents') return []

        const rect = element.getBoundingClientRect()

        if (rect.width === 0 || rect.height === 0) return []

        const isBoxed = isBox(element)
        const readOwnBorder = (side: (typeof SIDES)[number]) => (isBoxed ? 0 : readBorderWidth(style, side))
        const isLineWidth = (width: number) => width > 0 && width <= maxLineWidth
        const isFilled = readAlpha(style.backgroundColor) > 0
        const isItemContainer = ITEM_CONTAINER_DISPLAYS.has(style.display)
        const columnGap = isItemContainer ? Number.parseFloat(style.columnGap) : 0
        const rowGap = isItemContainer ? Number.parseFloat(style.rowGap) : 0
        const verticalLines = [
            { kind: 'border-s', x: rect.left, width: readOwnBorder('left') },
            { kind: 'border-e', x: rect.right - readOwnBorder('right'), width: readOwnBorder('right') },
            { kind: 'rule', x: rect.left, width: isFilled ? rect.width : 0 },
        ] as const satisfies readonly { kind: VerticalLineKind; x: number; width: number }[]
        const horizontalLines = [
            { kind: 'border-t', y: rect.top, height: readOwnBorder('top') },
            { kind: 'border-b', y: rect.bottom - readOwnBorder('bottom'), height: readOwnBorder('bottom') },
            { kind: 'rule', y: rect.top, height: isFilled ? rect.height : 0 },
        ] as const satisfies readonly { kind: HorizontalLineKind; y: number; height: number }[]
        const drawnVertical = verticalLines.filter((line) => isLineWidth(line.width))
        const drawnHorizontal = horizontalLines.filter((line) => isLineWidth(line.height))
        const source = drawnVertical.length + drawnHorizontal.length > 0 ? describe(element) : ''

        return [
            ...drawnVertical.flatMap((line) => toVerticalEntries({ ...line, top: rect.top, bottom: rect.bottom, source }, element, [], false)),
            ...drawnHorizontal.flatMap((line) => toHorizontalEntries({ ...line, left: rect.left, right: rect.right, source }, element, [], false)),
            ...(isLineWidth(columnGap) || isLineWidth(rowGap) ? readGapEntries(element, columnGap, rowGap) : []),
        ]
    }

    const entries = Array.from(document.body.querySelectorAll('*')).flatMap(readElementEntries)

    return {
        viewportWidth,
        viewportHeight: window.innerHeight,
        documentHeight: document.documentElement.scrollHeight,
        segments: entries.flatMap((entry) => (entry.type === 'vertical' ? [entry.segment] : [])),
        horizontalSegments: entries.flatMap((entry) => (entry.type === 'horizontal' ? [entry.segment] : [])),
        exceptionHits: entries.flatMap((entry) => (entry.type === 'exception' ? [entry.hit] : [])),
    }
}
