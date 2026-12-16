import type { FC } from 'react'
import type { JsonLdNode } from '@lib/seo/json-ld/site-json-ld'

type JsonLdScriptProps = { graph: JsonLdNode[] }

const SCRIPT_TAG_OPEN_PATTERN = /</g
const ESCAPED_LESS_THAN = '\\u003c'

export const JsonLdScript: FC<JsonLdScriptProps> = ({ graph }) => (
    <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(SCRIPT_TAG_OPEN_PATTERN, ESCAPED_LESS_THAN),
        }}
    />
)
