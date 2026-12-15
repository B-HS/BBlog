import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Typography } from '@sharpening/shadcn/components/typography'
import { MOCK_STATES, MOCK_VIEWERS } from '@lib/mock/variant.constant'
import { MockupSectionBar } from '@widgets/mockup-index/mockup-section-bar'

const THEME_CYCLE = ['시스템', '라이트', '다크'] as const

const HOW_TO_CELLS = [
    {
        eyebrow: 'VIEWER',
        title: '보는 사람',
        query: 'as',
        values: MOCK_VIEWERS,
        isMono: true,
        text: '한 번 고르면 쿠키(mock-as)에 30일 남아 다른 화면으로 가도 같은 사람으로 봅니다. 이 목차의 링크는 모두 as 를 적은 하드 내비게이션이라 눌러도 이전 사람이 남지 않습니다.',
    },
    {
        eyebrow: 'STATE',
        title: '화면 상태',
        query: 'state',
        values: MOCK_STATES,
        isMono: true,
        text: '라우트 주 데이터의 상태입니다. loading 은 loading.tsx 와 같은 스켈레톤, error 는 라우트 오류 패널을 그립니다. 쿠키에 남지 않고 요청마다 읽습니다.',
    },
    {
        eyebrow: 'BLOCK',
        title: '블록 상태',
        query: 'block',
        values: MOCK_STATES,
        isMono: true,
        text: '클라이언트가 따로 불러오는 블록(상세 댓글, 로그 다음 쪽, 에디터 이미지 목록)의 상태입니다. 화면의 나머지는 그대로 두고 그 블록만 바뀝니다.',
    },
    {
        eyebrow: 'THEME',
        title: '테마',
        query: null,
        values: THEME_CYCLE,
        isMono: false,
        text: '주소가 아니라 헤더 오른쪽 끝의 전환 버튼으로 바꿉니다. 누를 때마다 시스템, 라이트, 다크 순서로 돌고 고른 값은 브라우저에 남습니다.',
    },
] as const

type MockupHowToProps = { id: string }

export const MockupHowTo: FC<MockupHowToProps> = ({ id }) => (
    <section id={id} className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar eyebrow='HOW TO' title='시안 보는 법' end={<span className='font-mono'>?as · ?state · ?block</span>} />
        <div className='grid gap-px bg-border lg:grid-cols-2'>
            {HOW_TO_CELLS.map((cell) => (
                <div key={cell.eyebrow} className='flex min-w-0 flex-col gap-3 bg-card p-4'>
                    <div className='flex items-baseline justify-between gap-2'>
                        <h3 className='text-sm font-semibold'>{cell.title}</h3>
                        <Typography variant='eyebrow' className='font-mono'>
                            {cell.eyebrow}
                        </Typography>
                    </div>
                    <div className='flex flex-wrap items-center gap-1'>
                        {cell.query ? <span className='me-1 font-mono text-xs text-muted-foreground'>?{cell.query}=</span> : null}
                        {cell.values.map((value) => (
                            <Badge key={value} variant='outline' className={cell.isMono ? 'font-mono' : undefined}>
                                {value}
                            </Badge>
                        ))}
                    </div>
                    <p className='text-xs leading-relaxed text-muted-foreground'>{cell.text}</p>
                </div>
            ))}
        </div>
    </section>
)
