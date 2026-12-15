import type { Page } from 'playwright'
import { findContentRows } from './find-content-rows'
import { BOTTOM_GAP_COLOR_TOLERANCE, LINE_AUDIT_STICKY_CHROME_SELECTOR } from './line-audit.constant'
import type { BottomGapMeasurement } from './line-audit.type'

/**
 * Measures the plain band between the last content and the bottom of the viewport (`bottomGapPx`), and the plain space above that
 * content inside the same region (`topGapPx`): a panel whose content is centred has both, a screen that ends early has only the bottom
 * one. Only a document that fits the viewport has a band; a scrolling document fills the screen and reports null gaps.
 * @param page - Playwright page that finished loading, scrolled to the top
 * @param viewportPng - viewport screenshot of the same state
 */
export const readBottomGap = async (page: Page, viewportPng: Buffer): Promise<BottomGapMeasurement> => {
    const { viewportHeight, documentHeight, contentTop } = await page.evaluate(
        (stickyChromeSelector) => ({
            viewportHeight: window.innerHeight,
            documentHeight: document.documentElement.scrollHeight,
            contentTop: Math.max(
                0,
                ...Array.from(document.querySelectorAll(stickyChromeSelector)).map((chrome) => Math.ceil(chrome.getBoundingClientRect().bottom)),
            ),
        }),
        LINE_AUDIT_STICKY_CHROME_SELECTOR,
    )
    const measured = { viewportHeight, documentHeight, contentTop, isScrollable: documentHeight > viewportHeight }
    const rows = measured.isScrollable
        ? null
        : await page.evaluate(findContentRows, {
              pngBase64: viewportPng.toString('base64'),
              startRow: contentTop,
              colorTolerance: BOTTOM_GAP_COLOR_TOLERANCE,
          })

    if (!rows) return { ...measured, lastContentRow: null, regionTopRow: null, topGapPx: null, bottomGapPx: null }

    return {
        ...measured,
        lastContentRow: rows.lastContentRow,
        regionTopRow: rows.regionTopRow,
        topGapPx: rows.regionFirstContentRow < 0 ? 0 : rows.regionFirstContentRow - rows.regionTopRow - 1,
        bottomGapPx: viewportHeight - 1 - Math.max(rows.lastContentRow, contentTop - 1),
    }
}
