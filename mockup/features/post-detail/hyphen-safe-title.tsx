import type { FC } from 'react'

type HyphenSafeTitleProps = {
    title: string
}

const HYPHENATED_WORD_PATTERN = /(\S+-\S+)/

export const HyphenSafeTitle: FC<HyphenSafeTitleProps> = ({ title }) =>
    title.split(HYPHENATED_WORD_PATTERN).map((part, index) =>
        index % 2 === 1 ? (
            <span key={index} className='whitespace-nowrap'>
                {part}
            </span>
        ) : (
            part
        ),
    )
