import type { Page } from 'playwright'
import { collectStructureLines } from './collect-structure-lines'
import { findHorizontalDoubles } from './find-horizontal-doubles'
import { findLineMismatches } from './find-line-mismatches'
import { findOpenLineEnds } from './find-open-line-ends'
import { LINE_AUDIT_EXCEPTIONS } from './line-audit-exceptions.constant'
import {
    LINE_AUDIT_ADJACENT_TOLERANCE_PX,
    LINE_AUDIT_MAX_LINE_WIDTH_PX,
    LINE_AUDIT_MIN_VISIBLE_HEIGHT_PX,
    LINE_AUDIT_STICKY_CHROME_SELECTOR,
    LINE_AUDIT_VIEWPORT_EDGE_PX,
} from './line-audit.constant'
import type { LineAuditSummary } from './line-audit.type'
import { mergeHorizontalSegments } from './merge-horizontal-segments'
import { mergeVerticalSegments } from './merge-vertical-segments'

/**
 * Collects the structure lines of the open page, joins them, pairs the near misses and doubled lines and finds the line ends that
 * stop in mid-air. Lines are read with the document scrolled to the top, where sticky chrome sits in
 * its own place, and the scroll position is restored afterwards. Returns the summary that goes into reports and the joined lines.
 * The screen height used to decide whether two lines can be seen together is the viewport height, but never below the user's screen.
 * @param page - Playwright page that finished loading
 * @param thresholdPx - lines closer than this (and not on the same x) are a near miss
 */
export const runLineAudit = async (page: Page, thresholdPx: number) => {
    const scrolled = await page.evaluate(() => {
        const position = { left: window.scrollX, top: window.scrollY }

        window.scrollTo({ left: 0, top: 0, behavior: 'instant' })

        return position
    })
    const collected = await page.evaluate(collectStructureLines, {
        maxLineWidth: LINE_AUDIT_MAX_LINE_WIDTH_PX,
        viewportEdgePx: LINE_AUDIT_VIEWPORT_EDGE_PX,
        adjacentTolerancePx: LINE_AUDIT_ADJACENT_TOLERANCE_PX,
        stickyChromeSelector: LINE_AUDIT_STICKY_CHROME_SELECTOR,
        exceptions: LINE_AUDIT_EXCEPTIONS,
    })

    await page.evaluate((position) => window.scrollTo({ ...position, behavior: 'instant' }), scrolled)

    const visibleHeightPx = Math.max(collected.viewportHeight, LINE_AUDIT_MIN_VISIBLE_HEIGHT_PX)
    const lines = mergeVerticalSegments(collected.segments)
    const horizontalLines = mergeHorizontalSegments(collected.horizontalSegments)
    const mismatches = findLineMismatches(lines, { thresholdPx, visibleHeightPx })
    const horizontalDoubles = findHorizontalDoubles(horizontalLines)
    const openEnds = findOpenLineEnds({
        verticalLines: lines,
        verticalSegments: collected.segments,
        horizontalLines,
        horizontalSegments: collected.horizontalSegments,
        viewportWidth: collected.viewportWidth,
        documentHeight: collected.documentHeight,
    })
    const summary = {
        thresholdPx,
        visibleHeightPx,
        lineCount: lines.length,
        horizontalLineCount: horizontalLines.length,
        exceptionHits: collected.exceptionHits,
        mismatches,
        horizontalDoubles,
        openEnds,
    } satisfies LineAuditSummary

    return { summary, lines, horizontalLines }
}
