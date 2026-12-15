import type { FC } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import type { MockDecision } from '@lib/mock/mock-screens.constant'
import { MockupSectionBar } from '@widgets/mockup-index/mockup-section-bar'

type MockupDecisionSectionProps = {
    id: string
    eyebrow: string
    title: string
    note: string
    topicHeading: string
    valueHeading: string
    rows: readonly MockDecision[]
}

export const MockupDecisionSection: FC<MockupDecisionSectionProps> = ({ id, eyebrow, title, note, topicHeading, valueHeading, rows }) => (
    <section id={id} data-slot='mockup-decision-section' className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar eyebrow={eyebrow} title={title} count={rows.length} end={note} />
        <Table className='table-fixed min-w-200'>
            <TableHeader>
                <TableRow>
                    <TableHead className='w-12 ps-3.5'>번호</TableHead>
                    <TableHead>{topicHeading}</TableHead>
                    <TableHead className='w-[26rem] pe-3.5'>{valueHeading}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={row.id}>
                        <TableCell className='ps-3.5 align-top font-mono text-muted-foreground'>{row.id}</TableCell>
                        <TableCell className='align-top whitespace-normal'>{row.topic}</TableCell>
                        <TableCell className='pe-3.5 align-top whitespace-normal text-muted-foreground'>{row.value}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    </section>
)
