import type { CollectVerticalLinesOptions, LineExceptionHit, VerticalLineKind, VerticalLineSegment } from './line-audit.type'

type LineEntry = { segment: VerticalLineSegment; exceptionHit?: never } | { exceptionHit: LineExceptionHit; segment?: never }

/**
 * Collects the vertical structure lines painted on the current page. Runs inside the browser through `page.evaluate`, so it must not
 * reference anything outside its own body. Lines come from one-sided inline borders, hairline gaps of grid and flex containers whose
 * background shows between opaque children, and filled elements no wider than a line. Four-sided boxes, everything inside them,
 * fixed overlays and lines that sit on the viewport edge are left out.
 * @param options - line width limit, viewport edge margin, adjacency tolerance, sticky chrome selector and registered exceptions
 */
export const collectVerticalLines = ({
    maxLineWidth,
    viewportEdgePx,
    adjacentTolerancePx,
    stickyChromeSelector,
    exceptions,
}: CollectVerticalLinesOptions) => {
    const LAYOUT_CLASS_PATTERN = /^(?:[a-z0-9-]+:)*-?(?:w-|min-w-|max-w-|basis-|col-|grid-cols|flex-1|border-[sexlr]|gap-px|w-px|bg-border)/
    const SLASH_ALPHA_PATTERN = /\/\s*([\d.]+)(%?)\s*\)$/
    const RGBA_ALPHA_PATTERN = /^rgba\((?:[^,]+,){3}\s*([\d.]+)\s*\)$/
    const MAX_SHOWN_CLASSES = 4
    const MAX_LABEL_LENGTH = 24
    const MIN_OVERLAP_PX = 1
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

    const toEntries = (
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
            return [{ exceptionHit: { name: exception.name, source: line.source, x: line.x + scrollX, top: documentTop, bottom: documentBottom } }]
        }

        return [
            {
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

    const readSurface = (item: Element, rect: DOMRect) => {
        const ownColor = readStyle(item).backgroundColor

        if (readAlpha(ownColor) > 0) return ownColor

        const firstChild = item.firstElementChild

        if (!firstChild) return null

        const childRect = firstChild.getBoundingClientRect()
        const childColor = readStyle(firstChild).backgroundColor
        const isCovering =
            Math.abs(childRect.left - rect.left) <= adjacentTolerancePx && Math.abs(childRect.right - rect.right) <= adjacentTolerancePx

        return isCovering && readAlpha(childColor) > 0 ? childColor : null
    }

    const readGapEntries = (container: Element, columnGap: number) => {
        const items = readItems(container)
            .map((item) => ({ item, rect: item.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width > 0 && rect.height > 0)
        const backdrop = readBackdrop(container)

        return items.flatMap((before) =>
            items
                .filter(
                    (after) =>
                        after !== before &&
                        Math.abs(after.rect.left - (before.rect.right + columnGap)) <= adjacentTolerancePx &&
                        Math.min(before.rect.bottom, after.rect.bottom) - Math.max(before.rect.top, after.rect.top) > MIN_OVERLAP_PX,
                )
                .flatMap((after) => {
                    const surfaces = [readSurface(before.item, before.rect), readSurface(after.item, after.rect)].map((color) => color ?? backdrop)

                    if (surfaces.every((color) => color === backdrop)) return []

                    return toEntries(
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
                    )
                }),
        )
    }

    const readElementEntries = (element: Element): LineEntry[] => {
        if (element instanceof SVGElement) return []

        const style = readStyle(element)

        if (style.display === 'none' || style.display === 'contents') return []

        const rect = element.getBoundingClientRect()

        if (rect.width === 0 || rect.height === 0) return []

        const isBoxed = isBox(element)
        const leftWidth = isBoxed ? 0 : readBorderWidth(style, 'left')
        const rightWidth = isBoxed ? 0 : readBorderWidth(style, 'right')
        const columnGap = ITEM_CONTAINER_DISPLAYS.has(style.display) ? Number.parseFloat(style.columnGap) : 0
        const isLineWidth = (width: number) => width > 0 && width <= maxLineWidth
        const ownLines = [
            { kind: 'border-s', x: rect.left, width: leftWidth },
            { kind: 'border-e', x: rect.right - rightWidth, width: rightWidth },
            { kind: 'rule', x: rect.left, width: readAlpha(style.backgroundColor) > 0 ? rect.width : 0 },
        ] as const satisfies readonly { kind: VerticalLineKind; x: number; width: number }[]
        const drawnLines = ownLines.filter((line) => isLineWidth(line.width))
        const source = drawnLines.length > 0 ? describe(element) : ''

        return [
            ...drawnLines.flatMap((line) => toEntries({ ...line, top: rect.top, bottom: rect.bottom, source }, element, [], false)),
            ...(isLineWidth(columnGap) ? readGapEntries(element, columnGap) : []),
        ]
    }

    const entries = Array.from(document.body.querySelectorAll('*')).flatMap(readElementEntries)

    return {
        viewportWidth,
        viewportHeight: window.innerHeight,
        documentHeight: document.documentElement.scrollHeight,
        segments: entries.flatMap((entry) => (entry.segment ? [entry.segment] : [])),
        exceptionHits: entries.flatMap((entry) => (entry.exceptionHit ? [entry.exceptionHit] : [])),
    }
}
