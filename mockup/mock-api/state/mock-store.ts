import { createMockSeed } from '../seed/create-mock-seed'
import { getMockNow } from './mock-clock'
import type { MockData, MockDataset } from './mock-data.type'

let mockData = createMockSeed(getMockNow(), 'default')

export const getMockData = () => mockData

export const updateMockData = (update: (current: MockData) => MockData) => {
    mockData = update(mockData)
}

export const resetMockData = (dataset: MockDataset) => {
    mockData = createMockSeed(getMockNow(), dataset)
}
