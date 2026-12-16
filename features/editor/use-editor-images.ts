import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { QUERY_KEY } from '@lib/query/query-key'
import { deleteBlogImage, imageListQueryOptions, uploadBlogImage } from '@entities/image.client'
import { EDITOR_TOAST } from '@features/editor/editor.constant'
import type { ImageListState, UploadingImage } from '@features/editor/editor.type'
import { validateImageFile } from '@features/editor/validate-image-file'

export const useEditorImages = () => {
    const pendingUploadSequenceRef = useRef(0)

    const [uploadingImages, setUploadingImages] = useState<readonly UploadingImage[]>([])

    const queryClient = useQueryClient()
    const imageQuery = useQuery(imageListQueryOptions())

    const resolveImageListState = (): ImageListState => {
        if (imageQuery.isPending) return 'loading'
        if (imageQuery.isError) return 'error'

        return 'ready'
    }

    const uploadImageFile = async (file: File) => {
        const asset = await uploadBlogImage(file)
        await queryClient.invalidateQueries({ queryKey: QUERY_KEY.VIEWER.IMAGES })

        return asset
    }

    const uploadOneImageFile = async (file: File) => {
        const errorMessage = validateImageFile(file)
        if (errorMessage) {
            toast.error(errorMessage)
            return
        }

        pendingUploadSequenceRef.current += 1
        const uploadingId = `uploading-${pendingUploadSequenceRef.current}`
        setUploadingImages((current) => [...current, { id: uploadingId, name: file.name }])

        try {
            await uploadImageFile(file)
            toast.success(`${file.name} 업로드 완료`)
        } catch {
            toast.error(EDITOR_TOAST.IMAGE_UPLOAD_FAILED)
        } finally {
            setUploadingImages((current) => current.filter((item) => item.id !== uploadingId))
        }
    }

    const deleteImage = async (imageId: string) => {
        try {
            await deleteBlogImage(imageId)
            await queryClient.invalidateQueries({ queryKey: QUERY_KEY.VIEWER.IMAGES })
            toast.success(EDITOR_TOAST.IMAGE_DELETED)
            return true
        } catch {
            toast.error(EDITOR_TOAST.IMAGE_DELETE_FAILED)
            return false
        }
    }

    const retryImageList = async () => {
        await imageQuery.refetch()
    }

    return {
        images: imageQuery.data ?? [],
        uploadingImages,
        imageListState: resolveImageListState(),
        retryImageList,
        uploadImageFiles: (files: readonly File[]) => files.forEach((file) => void uploadOneImageFile(file)),
        uploadImageFile,
        deleteImage,
    }
}
