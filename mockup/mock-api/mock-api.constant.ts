import { resolve } from 'node:path'

export const MOCK_API_PORT = Number(process.env.MOCK_API_PORT ?? 4100)
export const MOCK_API_ORIGIN = `http://localhost:${MOCK_API_PORT}`
export const MOCK_APP_ORIGIN = process.env.MOCK_APP_ORIGIN ?? 'http://localhost:3000'

export const MOCK_VIEWER_COOKIE = 'mock_viewer'
export const MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

export const MOCK_ROOT_APP_DIR = resolve(import.meta.dirname, '..', '..')
export const MOCK_FIXTURE_DIR = resolve(import.meta.dirname, '..', 'public', 'fixtures')

export const MOCK_FIXTURE_PATH_PREFIX = '/fixtures/'
export const MOCK_UPLOAD_DIR_NAME = 'uploads'
export const MOCK_CONTROL_PATH_PREFIX = '/__mock/'
export const MOCK_UPLOAD_SERVER_PATH = '/__mock/upload'

export const MOCK_LOCAL_ORIGIN_PATTERN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

export const MS_PER_SECOND = 1000
export const MS_PER_MINUTE = 60 * MS_PER_SECOND
export const MS_PER_HOUR = 60 * MS_PER_MINUTE
export const MS_PER_DAY = 24 * MS_PER_HOUR
