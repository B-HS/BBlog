export type MockFaultRule = {
    id: number
    path: string
    method: string | null
    status: number | null
    delayMs: number
    remaining: number | null
}

type MockFaultInput = Omit<MockFaultRule, 'id'>

const PREFIX_WILDCARD = '*'

let faultRules: readonly MockFaultRule[] = []
let nextFaultId = 1

const matchesPath = (rulePath: string, pathname: string) => {
    if (!rulePath.endsWith(PREFIX_WILDCARD)) return rulePath === pathname

    return pathname.startsWith(rulePath.slice(0, -PREFIX_WILDCARD.length))
}

export const listMockFaults = () => faultRules

export const addMockFault = (input: MockFaultInput) => {
    const rule = { ...input, id: nextFaultId }
    nextFaultId += 1
    faultRules = [...faultRules, rule]

    return rule
}

export const clearMockFaults = () => {
    faultRules = []
}

export const takeMockFault = (method: string, pathname: string) => {
    const rule = faultRules.find((item) => matchesPath(item.path, pathname) && (item.method === null || item.method === method))
    if (!rule) return null

    if (rule.remaining !== null) {
        const remaining = rule.remaining - 1
        faultRules =
            remaining > 0
                ? faultRules.map((item) => (item.id === rule.id ? { ...item, remaining } : item))
                : faultRules.filter((item) => item.id !== rule.id)
    }

    return rule
}
