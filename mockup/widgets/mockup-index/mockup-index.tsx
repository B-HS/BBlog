import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CountText } from '@features/state/count-text'
import { SiteMain } from '@lib/layout/site-main'
import { SITE_SPLIT } from '@lib/layout/site-track.constant'
import { MOCK_API_PROPOSALS, MOCK_ASSUMPTIONS, MOCK_DECISIONS, MOCK_SCREEN_GROUPS, MOCK_SCREENS } from '@lib/mock/mock-screens.constant'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { MockupApiSection } from '@widgets/mockup-index/mockup-api-section'
import { MockupDecisionSection } from '@widgets/mockup-index/mockup-decision-section'
import { MockupHowTo } from '@widgets/mockup-index/mockup-how-to'
import { MockupPageBar } from '@widgets/mockup-index/mockup-page-bar'
import { MOCKUP_REVIEW_ITEMS } from '@widgets/mockup-index/mockup-review.constant'
import { MockupReviewSection } from '@widgets/mockup-index/mockup-review-section'
import { MockupScreenSection } from '@widgets/mockup-index/mockup-screen-section'
import { SectionBar } from '@widgets/section-bar/section-bar'

const SECTION_ID = {
    REVIEW: 'mockup-review',
    HOW_TO: 'mockup-how-to',
    API: 'mockup-api',
    DECISIONS: 'mockup-decisions',
    ASSUMPTIONS: 'mockup-assumptions',
} as const

const toScreenSectionId = (key: string) => `mockup-screen-${key}`

const INDEX_ENTRIES = [
    { id: SECTION_ID.REVIEW, label: '검토 반영(1차 · 2차 · 3차)', count: MOCKUP_REVIEW_ITEMS.length },
    { id: SECTION_ID.HOW_TO, label: '시안 보는 법', count: undefined },
    ...MOCK_SCREEN_GROUPS.map((group) => ({
        id: toScreenSectionId(group.key),
        label: group.label,
        count: MOCK_SCREENS.filter((entry) => entry.screen === group.key).length,
    })),
    { id: SECTION_ID.API, label: 'API 변경 제안', count: MOCK_API_PROPOSALS.length },
    { id: SECTION_ID.DECISIONS, label: '사용자 결정 대기', count: MOCK_DECISIONS.length },
    { id: SECTION_ID.ASSUMPTIONS, label: '시안이 가정한 설계 기본값', count: MOCK_ASSUMPTIONS.length },
]

export const MockupIndex: FC = () => (
    <SiteMain data-page='mockup-index'>
        <MockupPageBar count={MOCK_SCREENS.length} />
        <div className={cn('grid flex-1 gap-px bg-border', SITE_SPLIT.XL_RAIL_GRID)}>
            <nav aria-labelledby='mockup-index-nav' className='hidden min-w-0 flex-col bg-card xl:flex'>
                <SectionBar eyebrow='INDEX' title='구역' titleId='mockup-index-nav' count={INDEX_ENTRIES.length} />
                <LinkRowList>
                    {INDEX_ENTRIES.map((entry) => (
                        <LinkRow
                            key={entry.id}
                            href={`#${entry.id}`}
                            title={entry.label}
                            trailing={entry.count === undefined ? null : <CountText value={entry.count} />}
                        />
                    ))}
                </LinkRowList>
            </nav>
            <div className='flex min-w-0 flex-col bg-card'>
                <MockupReviewSection id={SECTION_ID.REVIEW} />
                <MockupHowTo id={SECTION_ID.HOW_TO} />
                {MOCK_SCREEN_GROUPS.map((group) => (
                    <MockupScreenSection
                        key={group.key}
                        id={toScreenSectionId(group.key)}
                        group={group}
                        entries={MOCK_SCREENS.filter((entry) => entry.screen === group.key)}
                    />
                ))}
                <MockupApiSection id={SECTION_ID.API} />
                <MockupDecisionSection
                    id={SECTION_ID.DECISIONS}
                    eyebrow='DECISIONS'
                    title='사용자 결정 대기'
                    note='시안은 기본값을 가정해 만들었습니다'
                    topicHeading='질문'
                    valueHeading='시안의 기본값'
                    rows={MOCK_DECISIONS}
                />
                <MockupDecisionSection
                    id={SECTION_ID.ASSUMPTIONS}
                    eyebrow='ASSUMPTIONS'
                    title='시안이 가정한 설계 기본값'
                    note='컨펌 때 화면으로 확인합니다'
                    topicHeading='항목'
                    valueHeading='가정'
                    rows={MOCK_ASSUMPTIONS}
                />
            </div>
        </div>
    </SiteMain>
)
