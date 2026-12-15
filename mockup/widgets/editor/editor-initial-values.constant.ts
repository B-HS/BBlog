import { CATEGORY_ID } from '@entities/category.fixture'
import type { EditorFormValues } from '@features/editor/editor-form.schema'

const REACT_COMPILER_TAG_ID = 16
const PERFORMANCE_TAG_ID = 13

const ERROR_DRAFT_BODY = [
    'React Compiler 를 켜고 `useMemo` 와 `useCallback` 을 지웠더니, 남은 `useEffect` 가 오히려 눈에 띄기 시작했다.',
    '',
    '## 지우지 못한 effect 세 종류',
    '',
    '1. 외부 시스템 구독: `matchMedia`, `ResizeObserver`',
    '2. 렌더 결과를 보고 다시 상태를 바꾸는 effect',
    '3. props 가 바뀔 때 상태를 초기화하는 effect',
    '',
    '첫 번째만 effect 로 남기고, 나머지는 렌더 중 계산이나 `key` 로 옮겼다.',
    '',
    '```tsx',
    "const isWide = useSyncExternalStore(subscribe, () => matchMedia('(min-width: 64rem)').matches, () => false)",
    '```',
].join('\n')

export const EDITOR_ERROR_DRAFT = {
    title: 'React Compiler 를 켠 뒤 남은 useEffect 정리하기',
    description: ERROR_DRAFT_BODY,
    categoryId: CATEGORY_ID.REACT,
    tagIds: [REACT_COMPILER_TAG_ID, PERFORMANCE_TAG_ID],
    isNotice: false,
    isHide: false,
    isComment: true,
} satisfies EditorFormValues

export const EMPTY_EDITOR_VALUES = {
    title: '',
    description: '',
    categoryId: null,
    tagIds: [],
    isNotice: false,
    isHide: false,
    isComment: true,
} satisfies EditorFormValues
