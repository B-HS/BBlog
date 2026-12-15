import { use } from 'react'
import { EditorSessionContext } from '@features/editor/editor-session-context'

export const useEditorSession = () => {
    const session = use(EditorSessionContext)
    if (!session) throw new Error('useEditorSession must be used inside EditorProvider')

    return session
}
