import type { FC } from 'react'
import { MOCK_ASSUMPTIONS, MOCK_DECISIONS, MOCK_SCREEN_GROUPS, MOCK_SCREENS, type MockScreenKey } from '@lib/mock/mock-screens.constant'
import { MockupApiSection } from '@widgets/mockup-index/mockup-api-section'
import { MockupDecisionSection } from '@widgets/mockup-index/mockup-decision-section'
import { MockupHowTo } from '@widgets/mockup-index/mockup-how-to'
import { MockupPageBar } from '@widgets/mockup-index/mockup-page-bar'
import { MockupScreenSection } from '@widgets/mockup-index/mockup-screen-section'

const LEFT_COLUMN_SCREENS = ['mockup', 'home', 'article-list', 'article-detail'] as const satisfies readonly MockScreenKey[]
const RIGHT_COLUMN_SCREENS = ['log', 'write', 'edit', 'login', 'not-found'] as const satisfies readonly MockScreenKey[]

const COLUMN_CLASS_NAME = 'flex min-w-0 flex-col bg-card'

const renderScreenSections = (keys: readonly MockScreenKey[]) =>
    MOCK_SCREEN_GROUPS.filter((group) => keys.some((key) => key === group.key)).map((group) => (
        <MockupScreenSection key={group.key} group={group} entries={MOCK_SCREENS.filter((entry) => entry.screen === group.key)} />
    ))

export const MockupIndex: FC = () => (
    <main data-slot='mockup-index' className='flex flex-col'>
        <MockupPageBar count={MOCK_SCREENS.length} />
        <MockupHowTo />
        <div className='grid gap-px border-b border-border bg-border 2xl:grid-cols-2'>
            <div className={COLUMN_CLASS_NAME}>{renderScreenSections(LEFT_COLUMN_SCREENS)}</div>
            <div className={COLUMN_CLASS_NAME}>
                {renderScreenSections(RIGHT_COLUMN_SCREENS)}
                <MockupApiSection />
            </div>
        </div>
        <div className='grid gap-px bg-border 2xl:grid-cols-2'>
            <MockupDecisionSection
                eyebrow='DECISIONS'
                title='사용자 결정 대기'
                note='시안은 기본값을 가정해 만들었습니다'
                topicHeading='질문'
                valueHeading='시안의 기본값'
                rows={MOCK_DECISIONS}
            />
            <MockupDecisionSection
                eyebrow='ASSUMPTIONS'
                title='시안이 가정한 설계 기본값'
                note='컨펌 때 화면으로 확인합니다'
                topicHeading='항목'
                valueHeading='가정'
                rows={MOCK_ASSUMPTIONS}
            />
        </div>
    </main>
)
