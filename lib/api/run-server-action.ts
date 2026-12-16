import type { ActionResult } from '@lib/api/action-result.type'
import { HTTP_STATUS } from '@lib/api/http-status.constant'

/**
 * Calls a Server Action and turns a rejected call (offline, stale action id, timeout) into a `NETWORK` failure result.
 * @param action - thunk that calls the Server Action
 */
export const runServerAction = async <Data>(action: () => Promise<ActionResult<Data>>): Promise<ActionResult<Data>> => {
    try {
        return await action()
    } catch {
        return { ok: false, code: 'NETWORK', status: HTTP_STATUS.NETWORK_FAILURE }
    }
}
