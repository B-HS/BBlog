import sharp from 'sharp'

const THUMBNAIL_WIDTH = 1200
const THUMBNAIL_HEIGHT = 630
const TITLE_MAX_LENGTH = 40
const XML_ESCAPE: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const XML_SPECIAL_PATTERN = /[&<>"']/g

const escapeXml = (value: string) => value.replace(XML_SPECIAL_PATTERN, (character) => XML_ESCAPE[character] ?? character)

export const renderPostThumbnail = async (title: string) => {
    const svg = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${THUMBNAIL_WIDTH}" height="${THUMBNAIL_HEIGHT}" viewBox="0 0 ${THUMBNAIL_WIDTH} ${THUMBNAIL_HEIGHT}">`,
        '<rect width="100%" height="100%" fill="#0a0a0a"/>',
        '<rect x="48" y="48" width="1104" height="534" fill="none" stroke="#2a2a2a"/>',
        '<text x="80" y="120" fill="#8a8a8a" font-family="monospace" font-size="28">HYUNSEOK · MOCK THUMBNAIL</text>',
        `<text x="80" y="330" fill="#f5f5f5" font-family="sans-serif" font-size="48">${escapeXml(title.slice(0, TITLE_MAX_LENGTH))}</text>`,
        '</svg>',
    ].join('')

    return new Uint8Array(await sharp(new TextEncoder().encode(svg)).png().toBuffer())
}
