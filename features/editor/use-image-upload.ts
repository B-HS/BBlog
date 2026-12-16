import { useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import type { ImageAsset } from '@entities/image.schema'
import { clampSelection } from '@features/editor/clamp-selection'
import { createBlockInsertion } from '@features/editor/create-block-insertion'
import { EDITOR_TOAST } from '@features/editor/editor.constant'
import type { TextEdit, TextSelection } from '@features/editor/editor.type'
import { validateImageFile } from '@features/editor/validate-image-file'

type UseImageUploadProps = {
    readText: () => string
    readSelection: () => TextSelection
    applyEdit: (edit: TextEdit, options?: { shouldFocus?: boolean }) => void
    uploadImageFile: (file: File) => Promise<ImageAsset>
}

export const useImageUpload = ({ readText, readSelection, applyEdit, uploadImageFile }: UseImageUploadProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const pendingSelectionRef = useRef<TextSelection | null>(null)
    const uploadCountRef = useRef(0)

    const [isUploading, setIsUploading] = useState(false)

    const replacePlaceholder = (placeholder: string, replacement: string) => {
        const text = readText()
        const index = text.indexOf(placeholder)
        if (index === -1) return

        const caret = readSelection()
        const shift = caret.start > index ? replacement.length - placeholder.length : 0
        const nextText = `${text.slice(0, index)}${replacement}${text.slice(index + placeholder.length)}`
        applyEdit({ text: nextText, selection: { start: caret.start + shift, end: caret.end + shift } }, { shouldFocus: false })
    }

    const handleImageButtonClick = () => {
        pendingSelectionRef.current = readSelection()
        fileInputRef.current?.click()
    }

    const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.item(0)
        event.target.value = ''
        if (!file) return

        const errorMessage = validateImageFile(file)
        if (errorMessage) {
            toast.error(errorMessage)
            return
        }

        uploadCountRef.current += 1
        const placeholder = `[업로드 중 ${uploadCountRef.current}: ${file.name}]`
        const text = readText()
        applyEdit(createBlockInsertion(text, clampSelection(text, pendingSelectionRef.current ?? readSelection()).end, placeholder))
        setIsUploading(true)

        try {
            const asset = await uploadImageFile(file)
            replacePlaceholder(placeholder, `![${file.name}](${asset.url})`)
            toast.success(EDITOR_TOAST.IMAGE_INSERTED)
        } catch {
            replacePlaceholder(placeholder, '')
            toast.error(EDITOR_TOAST.IMAGE_UPLOAD_FAILED)
        } finally {
            setIsUploading(false)
        }
    }

    return { fileInputRef, isUploading, handleImageButtonClick, handleFileSelect }
}
