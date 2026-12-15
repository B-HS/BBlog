import { GENERAL_POST_BODIES } from '@entities/post-body-general.fixture'
import { SPECIAL_POST_BODIES } from '@entities/post-body-special.fixture'

export const POST_BODY_BY_ID: Record<number, string> = { ...GENERAL_POST_BODIES, ...SPECIAL_POST_BODIES }
