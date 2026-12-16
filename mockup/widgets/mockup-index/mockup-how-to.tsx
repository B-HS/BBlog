import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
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
        isWide: false,
        text: '한 번 고르면 쿠키(mock-as)에 30일 남아 다른 화면으로 가도 같은 사람으로 봅니다. 이 목차의 링크는 모두 as 를 적은 하드 내비게이션이라 눌러도 이전 사람이 남지 않습니다.',
    },
    {
        eyebrow: 'STATE',
        title: '화면 상태',
        query: 'state',
        values: MOCK_STATES,
        isMono: true,
        isWide: false,
        text: '라우트 주 데이터의 상태입니다. loading 은 loading.tsx 와 같은 스켈레톤, error 는 라우트 오류 패널을 그립니다. 쿠키에 남지 않고 요청마다 읽습니다.',
    },
    {
        eyebrow: 'BLOCK',
        title: '블록 상태',
        query: 'block',
        values: MOCK_STATES,
        isMono: true,
        isWide: false,
        text: '클라이언트가 따로 불러오는 블록(상세 댓글, 로그 다음 쪽, 에디터 이미지 목록)의 상태입니다. 화면의 나머지는 그대로 두고 그 블록만 바뀝니다.',
    },
    {
        eyebrow: 'THEME',
        title: '테마',
        query: null,
        values: THEME_CYCLE,
        isMono: false,
        isWide: false,
        text: '주소가 아니라 헤더 오른쪽 끝의 전환 버튼으로 바꿉니다. 누를 때마다 시스템, 라이트, 다크 순서로 돌고 고른 값은 브라우저에 남습니다.',
    },
    {
        eyebrow: 'ADMIN',
        title: 'admin 화면에 들어가는 법',
        query: 'as',
        values: ['admin', 'guest'],
        isMono: true,
        isWide: true,
        text: '주소 끝에 ?as=admin 을 붙이면 admin 으로 봅니다(예: /write?as=admin). 쿠키(mock-as)에 30일 남아 이후 화면도 admin 이고, ?as=guest 를 붙이면 돌아옵니다. admin 전용 화면은 /write, /edit/41(공개 글), /edit/43(초안)이고, / · /article · /article/41 · /log 는 admin 일 때 관리 기능이 더 보입니다. 시안의 로그인 버튼은 일반 사용자(user)로만 들어갑니다. 구현 뒤에는 role 이 admin 인 계정으로 로그인하면 같은 화면이 되고, 사용자 · 댓글 전체 관리는 지금처럼 b-hub 의 어드민에 남습니다(bblog 에는 /admin 라우트가 없습니다).',
    },
] as const

type MockupHowToProps = { id: string }

export const MockupHowTo: FC<MockupHowToProps> = ({ id }) => (
    <section id={id} className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar eyebrow='HOW TO' title='시안 보는 법' end={<span className='font-mono'>?as · ?state · ?block</span>} />
        <div className='grid gap-px bg-border lg:grid-cols-2'>
            {HOW_TO_CELLS.map((cell) => (
                <div key={cell.eyebrow} className={cn('flex min-w-0 flex-col gap-3 bg-card p-4', cell.isWide && 'lg:col-span-2')}>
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
