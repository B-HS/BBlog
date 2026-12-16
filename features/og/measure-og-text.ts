type OgTextFamily = 'sans' | 'mono'

const SANS_ASCII_ADVANCE_GROUPS = [
    { advanceEm: 0.24, characters: ' ' },
    { advanceEm: 0.26, characters: `'ijlI.:;,!` },
    { advanceEm: 0.37, characters: '|f/\\t()[]{}"r' },
    { advanceEm: 0.46, characters: '-_1^`' },
    { advanceEm: 0.55, characters: '*?sJzxLkavycF7e' },
    { advanceEm: 0.62, characters: 'EounhgpqbdP$SRZ#023456789&+<=>~BT' },
    { advanceEm: 0.71, characters: 'KXYAVDUNCHGOQ' },
    { advanceEm: 0.87, characters: 'wmM@%W' },
] as const

const SANS_ASCII_ADVANCE_EM = new Map(
    SANS_ASCII_ADVANCE_GROUPS.flatMap(({ advanceEm, characters }) => [...characters].map((character) => [character, advanceEm] as const)),
)

const LATIN_ADVANCE_EM = 0.62
const WIDE_ADVANCE_EM = 0.87
const MONO_ADVANCE_EM = 0.6
const LATIN_EXTENDED_END = 0x24f

const isLatinCharacter = (character: string) => (character.codePointAt(0) ?? 0) <= LATIN_EXTENDED_END

const measureCharacterEm = (character: string, family: OgTextFamily) => {
    if (!isLatinCharacter(character)) return WIDE_ADVANCE_EM
    if (family === 'mono') return MONO_ADVANCE_EM

    return SANS_ASCII_ADVANCE_EM.get(character) ?? LATIN_ADVANCE_EM
}

export const measureOgTextEm = (text: string, family: OgTextFamily, letterSpacingEm = 0) =>
    [...text].reduce((width, character) => width + measureCharacterEm(character, family) + letterSpacingEm, 0)
