import { IMAGE_FIXTURES } from '@entities/image.fixture'
import type { ImageAsset } from '@entities/image.type'
import { getMockVariant } from '@lib/mock/variant'

export const getImageList = async (): Promise<ImageAsset[]> => {
    const { viewer } = await getMockVariant()

    return viewer === 'admin' ? [...IMAGE_FIXTURES] : []
}
