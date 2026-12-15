import type { FC } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { Badge } from '@sharpening/shadcn/components/badge'
import type { MockScreenEntry, MockScreenGroup } from '@lib/mock/mock-screens.constant'
import { MockupApiBadge } from '@widgets/mockup-index/mockup-api-badge'
import { MockupSectionBar } from '@widgets/mockup-index/mockup-section-bar'
import { MockupViewerBadge } from '@widgets/mockup-index/mockup-viewer-badge'

const ID_DIGITS = 2

type MockupScreenSectionProps = { id: string; group: MockScreenGroup; entries: readonly MockScreenEntry[] }

export const MockupScreenSection: FC<MockupScreenSectionProps> = ({ id, group, entries }) => (
    <section id={id} data-slot='mockup-screen-section' data-screen={group.key} className='min-w-0 border-b border-border last:border-b-0'>
        <MockupSectionBar
            eyebrow={group.eyebrow}
            title={group.label}
            count={entries.length}
            end={
                <>
                    <span className='font-mono'>{group.files}</span> · {group.bundle}
                </>
            }
        />
        <Table className='md:table-fixed md:min-w-280'>
            <TableHeader>
                <TableRow>
                    <TableHead className='w-14 ps-3.5'>번호</TableHead>
                    <TableHead className='md:w-[27rem]'>URL</TableHead>
                    <TableHead className='hidden md:table-cell'>보이는 것</TableHead>
                    <TableHead className='w-24'>보는 사람</TableHead>
                    <TableHead className='w-16'>응답</TableHead>
                    <TableHead className='w-64 pe-3.5'>API</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {entries.map((entry) => (
                    <TableRow key={entry.id} data-mock-id={entry.id}>
                        <TableCell className='ps-3.5 font-mono text-muted-foreground'>{String(entry.id).padStart(ID_DIGITS, '0')}</TableCell>
                        <TableCell>
                            <a
                                href={entry.url}
                                className='font-mono underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'>
                                {entry.url}
                            </a>
                            <span className='mt-0.5 block max-w-64 whitespace-normal text-muted-foreground md:hidden'>{entry.description}</span>
                        </TableCell>
                        <TableCell className='hidden whitespace-normal md:table-cell'>{entry.description}</TableCell>
                        <TableCell>
                            <MockupViewerBadge viewer={entry.viewer} />
                        </TableCell>
                        <TableCell>
                            {entry.expectedStatus === 404 ? (
                                <Badge variant='warning' className='font-mono'>
                                    404
                                </Badge>
                            ) : (
                                <span className='font-mono text-muted-foreground'>{entry.expectedStatus}</span>
                            )}
                        </TableCell>
                        <TableCell className='pe-3.5'>
                            {entry.apiIds.length === 0 ? (
                                <span className='text-muted-foreground'>-</span>
                            ) : (
                                <div className='flex items-center gap-1'>
                                    {entry.apiIds.map((apiId) => (
                                        <MockupApiBadge key={apiId} apiId={apiId} />
                                    ))}
                                </div>
                            )}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    </section>
)
