import { createContext } from 'react'
import type { EditorSession } from '@features/editor/editor.type'

export const EditorSessionContext = createContext<EditorSession | null>(null)
