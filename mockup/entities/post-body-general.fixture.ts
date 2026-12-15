import { GENERAL_POST_BODIES_1 } from '@entities/post-body-general-1.fixture'
import { GENERAL_POST_BODIES_2 } from '@entities/post-body-general-2.fixture'
import { GENERAL_POST_BODIES_3 } from '@entities/post-body-general-3.fixture'
import { GENERAL_POST_BODIES_4 } from '@entities/post-body-general-4.fixture'
import { GENERAL_POST_BODIES_5 } from '@entities/post-body-general-5.fixture'

export const GENERAL_POST_BODIES: Record<number, string> = {
    ...GENERAL_POST_BODIES_1,
    ...GENERAL_POST_BODIES_2,
    ...GENERAL_POST_BODIES_3,
    ...GENERAL_POST_BODIES_4,
    ...GENERAL_POST_BODIES_5,
}
