import type { FC, ReactNode } from 'react'
import { BRAND_LABEL } from '@entities/owner.constant'
import { fitOgHeadline } from '@features/og/fit-og-headline'
import type { OG_FRAME_LAYOUT } from '@features/og/og-frame-layout.constant'
import { OG_THEME } from '@features/og/og-theme.constant'
import type { OgImageVariant } from '@lib/seo/og-image-url'

type OgFrameProps = {
    size: { width: number; height: number }
    layout: (typeof OG_FRAME_LAYOUT)[OgImageVariant]
    eyebrow: string
    kind: string
    isKindEmphasized?: boolean
    title: string
    excerpt: string
    facts: readonly ReactNode[]
}

const BAND_LABEL_STYLE = {
    fontFamily: OG_THEME.FONT_FAMILY.MONO,
    fontSize: OG_THEME.EYEBROW_FONT_SIZE,
    letterSpacing: OG_THEME.EYEBROW_LETTER_SPACING,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
} as const

const BAND_CELL_STYLE = {
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
    paddingLeft: OG_THEME.FACT_PADDING_X,
    paddingRight: OG_THEME.FACT_PADDING_X,
    backgroundColor: OG_THEME.COLOR.BAND,
} as const

const WIDE_SCRIPT_PATTERN = /[^\u0020-\u024f]/u

export const OgFrame: FC<OgFrameProps> = ({ size, layout, eyebrow, kind, isKindEmphasized = false, title, excerpt, facts }) => {
    const headline = fitOgHeadline({
        title,
        excerpt,
        layout,
        lineWidth: size.width - OG_THEME.INSET_X * 2,
        bodyHeight: size.height - OG_THEME.TOP_BAND_HEIGHT - OG_THEME.FACT_BAND_HEIGHT - OG_THEME.LINE_WIDTH * 2 - layout.bodyPaddingY * 2,
    })

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                height: '100%',
                gap: OG_THEME.LINE_WIDTH,
                backgroundColor: OG_THEME.COLOR.LINE,
                color: OG_THEME.COLOR.FOREGROUND,
                fontFamily: OG_THEME.FONT_FAMILY.SANS,
            }}>
            <div
                style={{
                    display: 'flex',
                    flexShrink: 0,
                    height: OG_THEME.TOP_BAND_HEIGHT,
                    gap: OG_THEME.LINE_WIDTH,
                    backgroundColor: OG_THEME.COLOR.BAND_LINE,
                }}>
                <div
                    style={{
                        ...BAND_CELL_STYLE,
                        flexShrink: 0,
                        gap: OG_THEME.SIGNAL_MARK_GAP,
                        width: OG_THEME.RAIL_WIDTH,
                        paddingLeft: OG_THEME.INSET_X,
                    }}>
                    <div style={{ width: OG_THEME.SIGNAL_MARK_SIZE, height: OG_THEME.SIGNAL_MARK_SIZE, backgroundColor: OG_THEME.COLOR.SIGNAL }} />
                    <div
                        style={{
                            fontFamily: OG_THEME.FONT_FAMILY.MONO,
                            fontSize: OG_THEME.BRAND_FONT_SIZE,
                            letterSpacing: OG_THEME.BRAND_LETTER_SPACING,
                        }}>
                        {BRAND_LABEL}
                    </div>
                </div>
                <div style={{ ...BAND_CELL_STYLE, flexGrow: 1, flexShrink: 1, flexBasis: 0, overflow: 'hidden' }}>
                    <div
                        style={{
                            ...BAND_LABEL_STYLE,
                            flexGrow: 1,
                            flexShrink: 1,
                            minWidth: 0,
                            letterSpacing: WIDE_SCRIPT_PATTERN.test(eyebrow) ? OG_THEME.WIDE_SCRIPT_LETTER_SPACING : OG_THEME.EYEBROW_LETTER_SPACING,
                            color: OG_THEME.COLOR.MUTED_FOREGROUND,
                        }}>
                        {eyebrow}
                    </div>
                </div>
                <div style={{ ...BAND_CELL_STYLE, flexShrink: 0, width: OG_THEME.END_CELL_WIDTH }}>
                    <div style={{ ...BAND_LABEL_STYLE, color: isKindEmphasized ? OG_THEME.COLOR.FOREGROUND : OG_THEME.COLOR.MUTED_FOREGROUND }}>
                        {kind}
                    </div>
                </div>
            </div>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: headline.excerpt.lineCount > 0 ? 'space-between' : 'flex-end',
                    flexGrow: 1,
                    minHeight: 0,
                    overflow: 'hidden',
                    paddingTop: layout.bodyPaddingY,
                    paddingBottom: layout.bodyPaddingY,
                    paddingLeft: OG_THEME.INSET_X,
                    paddingRight: OG_THEME.INSET_X,
                    backgroundColor: OG_THEME.COLOR.SURFACE,
                }}>
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        flexShrink: 0,
                        fontSize: headline.title.fontSize,
                        lineHeight: OG_THEME.TITLE_LINE_HEIGHT,
                        letterSpacing: `${OG_THEME.TITLE_LETTER_SPACING_EM}em`,
                        whiteSpace: 'pre',
                    }}>
                    {headline.title.lines.map((line, index) => (
                        <div key={index}>{line}</div>
                    ))}
                </div>
                {headline.excerpt.lineCount > 0 && (
                    <div
                        style={{
                            display: 'block',
                            fontSize: layout.excerptFontSize,
                            lineHeight: OG_THEME.EXCERPT_LINE_HEIGHT,
                            color: OG_THEME.COLOR.MUTED_FOREGROUND,
                            wordBreak: headline.excerpt.isBreakWord ? 'break-word' : 'keep-all',
                            lineClamp: headline.excerpt.lineCount,
                        }}>
                        {headline.excerpt.text}
                    </div>
                )}
            </div>
            <div style={{ display: 'flex', flexShrink: 0, height: OG_THEME.FACT_BAND_HEIGHT, gap: OG_THEME.LINE_WIDTH }}>{facts}</div>
        </div>
    )
}
