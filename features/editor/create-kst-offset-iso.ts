import { KST_OFFSET } from '@features/editor/editor.constant'

export const createKstOffsetIso = (date: string, time: string) => `${date}T${time}:00${KST_OFFSET}`
