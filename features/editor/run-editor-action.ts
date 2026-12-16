import type { ActionResult } from '@lib/api/action-result.type'
import { HTTP_STATUS } from '@lib/api/http-status.constant'

export const runEditorAction = async <Data>(action: () => Promise<ActionResult<Data>>): Promise<ActionResult<Data>> => {
    try {
        return await action()
    } catch {
        return { ok: false, code: 'NETWORK', status: HTTP_STATUS.NETWORK_FAILURE }
    }
}
