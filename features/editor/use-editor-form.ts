import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { EDITOR_FORM_SCHEMA, type EditorFormValues } from '@features/editor/editor-form.schema'

export const useEditorForm = (defaultValues: EditorFormValues) => useForm({ resolver: zodResolver(EDITOR_FORM_SCHEMA), defaultValues })

export type EditorForm = ReturnType<typeof useEditorForm>
