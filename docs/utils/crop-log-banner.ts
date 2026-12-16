import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SOURCE_PATH = fileURLToPath(new URL('../../lib/images/banner.jpeg', import.meta.url))
const OUTPUT_PATH = fileURLToPath(new URL('../../lib/images/log-banner-strip.jpeg', import.meta.url))

const STRIP_WIDTH = 3072
const STRIP_HEIGHT = 256
const DARK_EDGE_TRIM_PX = 6
const FOCUS_CENTER_Y_RATIO = 0.418
const JPEG_QUALITY = 90

const { width, height } = await sharp(SOURCE_PATH).metadata()
if (!width || !height) throw new Error(`cannot read the size of ${SOURCE_PATH}`)

const cropWidth = width - DARK_EDGE_TRIM_PX * 2
const cropHeight = Math.round((cropWidth * STRIP_HEIGHT) / STRIP_WIDTH)
const cropTop = Math.min(height - cropHeight, Math.max(0, Math.round(height * FOCUS_CENTER_Y_RATIO - cropHeight / 2)))

const output = await sharp(SOURCE_PATH)
    .extract({ left: DARK_EDGE_TRIM_PX, top: cropTop, width: cropWidth, height: cropHeight })
    .resize(STRIP_WIDTH, STRIP_HEIGHT)
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true })
    .toFile(OUTPUT_PATH)

console.log(`${OUTPUT_PATH}: ${output.width}x${output.height}, ${output.size} bytes (source ${width}x${height}, crop top ${cropTop})`)
