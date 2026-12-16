import { z } from 'zod'
import type { RootSchemaName, RootSchemaRegistry } from './root-contract'

export type ContractTarget =
    { source: 'root'; name: RootSchemaName; scope: 'body' | 'data-items' } | { source: 'local'; name: string; schema: z.ZodType }

export const rootBody = (name: RootSchemaName): ContractTarget => ({ source: 'root', name, scope: 'body' })

export const rootDataItems = (name: RootSchemaName): ContractTarget => ({ source: 'root', name, scope: 'data-items' })

export const localBody = (name: string, schema: z.ZodType): ContractTarget => ({ source: 'local', name, schema })

const dataItemsSchema = z.object({ data: z.array(z.unknown()) })

const isItemScope = (target: ContractTarget) => target.source === 'root' && target.scope === 'data-items'

const toCheckedValues = (target: ContractTarget, body: unknown) => {
    if (!isItemScope(target)) return [body]

    const parsed = dataItemsSchema.safeParse(body)
    return parsed.success ? parsed.data.data : [undefined]
}

export const checkContract = (registry: RootSchemaRegistry, targets: readonly ContractTarget[], body: unknown) =>
    targets.flatMap((target) => {
        const schema = target.source === 'root' ? registry.get(target.name) : target.schema
        const label = target.source === 'root' ? target.name : `local:${target.name}`

        return toCheckedValues(target, body).flatMap((value, index) => {
            const result = schema.safeParse(value)
            if (result.success) return []

            return [`${label}${isItemScope(target) ? ` #${index}` : ''}: ${z.prettifyError(result.error)}`]
        })
    })

const errorObjectSchema = z.object({ code: z.string(), message: z.string() })

export const checkErrorContract = (registry: RootSchemaRegistry, body: unknown) => {
    const envelope = registry.get('apiErrorBodySchema').safeParse(body)
    if (!envelope.success) return [`apiErrorBodySchema: ${z.prettifyError(envelope.error)}`]

    const errorObject = z.object({ success: z.literal(false), error: errorObjectSchema }).safeParse(body)
    if (!errorObject.success) {
        const validationShape = z.object({ success: z.literal(false), error: z.array(z.unknown()) }).safeParse(body)
        return validationShape.success ? [] : [`error envelope: ${z.prettifyError(errorObject.error)}`]
    }

    const code = registry.get('apiErrorCodeSchema').safeParse(errorObject.data.error.code)
    return code.success ? [] : [`apiErrorCodeSchema: ${errorObject.data.error.code} 는 계약의 오류 코드가 아닙니다`]
}
