/**
 * Finds the last content row of a viewport screenshot and the region that content sits in. Runs inside the browser through
 * `page.evaluate` (it decodes the PNG with an `Image` and a canvas), so it must not reference anything outside its body.
 * The bottom-left pixel gives the background of the bottom band. A row is plain when every pixel matches that color within the tolerance;
 * text, images, vertical lines crossing the row and horizontal edges make it content. The region of the last content is bounded above by
 * the nearest row that holds no pixel of the band color (a full-width line or a surface of another color), or by the sticky chrome.
 * When the last content row itself holds no band-colored pixel, the band below is a region of its own with nothing in it.
 * @param input - base64 PNG of the viewport, the first row below the sticky chrome and the per-channel tolerance
 * @returns the last content row (-1 when there is none), the boundary row above its region and the first content row in that region
 * (-1 when the band is empty), or null when the image cannot be read
 */
export const findContentRows = async ({ pngBase64, startRow, colorTolerance }: { pngBase64: string; startRow: number; colorTolerance: number }) => {
    const CHANNELS = 4
    const COLOR_CHANNELS = 3
    const image = new Image()

    image.src = `data:image/png;base64,${pngBase64}`
    await image.decode()

    const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight)
    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (!context) return null

    context.drawImage(image, 0, 0)

    const { data, width, height } = context.getImageData(0, 0, image.naturalWidth, image.naturalHeight)
    const reference = Array.from({ length: COLOR_CHANNELS }, (_, channel) => data[(height - 1) * width * CHANNELS + channel] ?? 0)
    const columns = Array.from({ length: width }, (_, column) => column)
    const isBandPixel = (row: number, column: number) =>
        reference.every((value, channel) => Math.abs((data[(row * width + column) * CHANNELS + channel] ?? 0) - value) <= colorTolerance)
    const isPlainRow = (row: number) => columns.every((column) => isBandPixel(row, column))
    const isBoundaryRow = (row: number) => columns.every((column) => !isBandPixel(row, column))
    const firstRow = Math.min(Math.max(0, startRow), height - 1)
    const rows = Array.from({ length: height - firstRow }, (_, index) => firstRow + index)
    const lastContentRow = rows.findLast((row) => !isPlainRow(row)) ?? -1

    if (lastContentRow < 0) return { lastContentRow, regionTopRow: firstRow - 1, regionFirstContentRow: -1 }
    if (isBoundaryRow(lastContentRow)) return { lastContentRow, regionTopRow: lastContentRow, regionFirstContentRow: -1 }

    const regionTopRow = rows.findLast((row) => row < lastContentRow && isBoundaryRow(row)) ?? firstRow - 1

    return {
        lastContentRow,
        regionTopRow,
        regionFirstContentRow: rows.find((row) => row > regionTopRow && !isPlainRow(row)) ?? lastContentRow,
    }
}
