import type { FC } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { MOCKUP_REVIEW_DOC_PATHS, MOCKUP_REVIEW_ITEMS } from '@widgets/mockup-index/mockup-review.constant'
import { MockupSectionBar } from '@widgets/mockup-index/mockup-section-bar'

type MockupReviewSectionProps = { id: string }

export const MockupReviewSection: FC<MockupReviewSectionProps> = ({ id }) => (
    <section id={id} data-slot='mockup-review-section' className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar
            eyebrow='REVIEW 1 · 2 · 3'
            title='검토 반영'
            count={MOCKUP_REVIEW_ITEMS.length}
            end={<span className='font-mono'>{MOCKUP_REVIEW_DOC_PATHS.join(' · ')}</span>}
        />
        <Table className='table-fixed min-w-240'>
            <TableHeader>
                <TableRow>
                    <TableHead className='w-16 ps-3.5'>ID</TableHead>
                    <TableHead className='w-20'>화면</TableHead>
                    <TableHead>사용자 의견</TableHead>
                    <TableHead>반영</TableHead>
                    <TableHead className='w-56 pe-3.5'>확인 URL</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {MOCKUP_REVIEW_ITEMS.map((item) => (
                    <TableRow key={item.id} data-review-id={item.id}>
                        <TableCell className='ps-3.5 align-top font-mono text-muted-foreground'>{item.id}</TableCell>
                        <TableCell className='align-top'>{item.screen}</TableCell>
                        <TableCell className='align-top whitespace-normal text-muted-foreground'>{item.opinion}</TableCell>
                        <TableCell className='align-top whitespace-normal'>{item.decision}</TableCell>
                        <TableCell className='pe-3.5 align-top'>
                            <a
                                href={item.href}
                                className='block truncate font-mono underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'>
                                {item.href}
                            </a>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    </section>
)
