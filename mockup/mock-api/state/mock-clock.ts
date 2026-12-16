import { MS_PER_SECOND } from '../mock-api.constant'

let clockOffsetMs = 0

export const truncateToSecond = (date: Date) => new Date(Math.floor(date.getTime() / MS_PER_SECOND) * MS_PER_SECOND)

export const getMockNow = () => new Date(Date.now() + clockOffsetMs)

export const setMockNow = (target: Date) => {
    clockOffsetMs = target.getTime() - Date.now()
}

export const advanceMockClock = (seconds: number) => {
    clockOffsetMs += seconds * MS_PER_SECOND
}

export const resetMockClock = () => {
    clockOffsetMs = 0
}

export const describeMockClock = () => ({
    now: getMockNow().toISOString(),
    realNow: new Date().toISOString(),
    offsetSeconds: Math.round(clockOffsetMs / MS_PER_SECOND),
})
