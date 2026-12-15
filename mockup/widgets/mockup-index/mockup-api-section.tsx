import type { FC } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { MOCK_API_PRIORITY_DEFINITIONS, MOCK_API_PROPOSALS, MOCK_SCREENS, type MockApiId } from '@lib/mock/mock-screens.constant'
import { MockupPriorityBadge } from '@widgets/mockup-index/mockup-priority-badge'
import { MockupSectionBar } from '@widgets/mockup-index/mockup-section-bar'

const countScreensUsing = (apiId: MockApiId) => MOCK_SCREENS.filter((screen) => screen.apiIds.some((item) => item === apiId)).length

type MockupApiSectionProps = { id: string }

export const MockupApiSection: FC<MockupApiSectionProps> = ({ id }) => (
    <section id={id} data-slot='mockup-api-section' className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar eyebrow='API' title='API 변경 제안' count={MOCK_API_PROPOSALS.length} end={<span className='font-mono'>b-hub</span>} />
        <ul className='flex flex-col border-b border-border'>
            {MOCK_API_PRIORITY_DEFINITIONS.map((item) => (
                <li key={item.priority} className='flex min-w-0 items-start gap-3 border-b border-border px-3.5 py-2.5 last:border-b-0'>
                    <MockupPriorityBadge priority={item.priority} className='shrink-0' />
                    <p className='min-w-0 text-xs leading-relaxed text-muted-foreground'>{item.definition}</p>
                </li>
            ))}
        </ul>
        <Table className='table-fixed min-w-250'>
            <TableHeader>
                <TableRow>
                    <TableHead className='w-20 ps-3.5'>ID</TableHead>
                    <TableHead>제목</TableHead>
                    <TableHead className='w-24'>우선순위</TableHead>
                    <TableHead className='w-20'>난이도</TableHead>
                    <TableHead className='w-[22rem]'>쓰는 화면</TableHead>
                    <TableHead className='w-24 pe-3.5 text-end'>시안 URL</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {MOCK_API_PROPOSALS.map((proposal) => {
                    const screenCount = countScreensUsing(proposal.id)

                    return (
                        <TableRow key={proposal.id} data-api-id={proposal.id}>
                            <TableCell className='ps-3.5 font-mono'>{proposal.id}</TableCell>
                            <TableCell className='whitespace-normal'>
                                <p>{proposal.title}</p>
                                <p className='mt-0.5 font-mono text-2xs text-muted-foreground'>{proposal.target}</p>
                            </TableCell>
                            <TableCell>
                                <MockupPriorityBadge priority={proposal.priority} />
                            </TableCell>
                            <TableCell className='font-mono'>{proposal.difficulty}</TableCell>
                            <TableCell className='whitespace-normal text-muted-foreground'>{proposal.screens}</TableCell>
                            <TableCell className={`pe-3.5 text-end font-mono ${screenCount === 0 ? 'text-muted-foreground' : ''}`}>
                                {screenCount}
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    </section>
)
