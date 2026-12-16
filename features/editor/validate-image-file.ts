import { EDITOR_TOAST, IMAGE_MAX_BYTES } from '@features/editor/editor.constant'

export const validateImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return EDITOR_TOAST.IMAGE_ONLY
    if (file.size > IMAGE_MAX_BYTES) return EDITOR_TOAST.IMAGE_TOO_LARGE

    return null
}
