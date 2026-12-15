import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { EDITOR_LAYOUT_CLASS, EDITOR_TAB_CLASS, EDITOR_TOOLBAR_CELL_CLASS } from '@features/editor/editor-layout-class.constant'
import { PageBar } from '@widgets/page-bar/page-bar'

const TOOLBAR_START_CELLS = [
    { key: 'undo', className: EDITOR_TOOLBAR_CELL_CLASS.RAIL },
    { key: 'redo', className: EDITOR_TOOLBAR_CELL_CLASS.RAIL },
    { key: 'bold', className: EDITOR_TOOLBAR_CELL_CLASS.RAIL },
    { key: 'italic', className: EDITOR_TOOLBAR_CELL_CLASS.RAIL },
    { key: 'strike', className: EDITOR_TOOLBAR_CELL_CLASS.NAV },
    { key: 'code', className: EDITOR_TOOLBAR_CELL_CLASS.NAV },
] as const
const TOOLBAR_END_CELLS = [
    { key: 'link', className: EDITOR_TOOLBAR_CELL_CLASS.END_ICON },
    { key: 'image', className: EDITOR_TOOLBAR_CELL_CLASS.END_TEXT },
] as const
const BODY_LINE_WIDTHS = ['w-3/4', 'w-full', 'w-11/12', 'w-2/5', 'w-0', 'w-1/3', 'w-full', 'w-5/6', 'w-3/5', 'w-0', 'w-1/2', 'w-4/5'] as const
const PROSE_LINE_WIDTHS = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'] as const
const INSPECTOR_SECTIONS = [
    { key: 'classify', fieldCount: 2 },
    { key: 'visibility', fieldCount: 3 },
    { key: 'images', fieldCount: 1 },
    { key: 'info', fieldCount: 1 },
] as const
const TAB_CELLS = [
    { key: 'write', className: EDITOR_TAB_CLASS.WRITE },
    { key: 'preview', className: EDITOR_TAB_CLASS.PREVIEW },
    { key: 'settings', className: EDITOR_TAB_CLASS.SETTINGS },
] as const

const BAR_CELL_SKELETON = (
    <span className='flex items-center px-2.5'>
        <Skeleton className='h-3 w-full' />
    </span>
)

export const EditorSkeleton: FC = () => (
    <div data-slot='editor-skeleton' aria-busy='true' className={EDITOR_LAYOUT_CLASS.SHELL}>
        <span className='sr-only'>편집할 글을 불러오는 중</span>
        <PageBar eyebrow='EDIT' title='글 수정' endActions={[BAR_CELL_SKELETON, BAR_CELL_SKELETON]} />
        <div className={EDITOR_LAYOUT_CLASS.GRID}>
            <div
                aria-hidden='true'
                className={cn('flex h-9 shrink-0 items-stretch border-b border-border bg-muted/35', EDITOR_LAYOUT_CLASS.TAB_LIST)}>
                {TAB_CELLS.map((cell) => (
                    <div key={cell.key} className={cn('flex items-center justify-center border-e border-border px-3.5', cell.className)}>
                        <Skeleton className='h-2.5 w-9' />
                    </div>
                ))}
            </div>
            <div aria-hidden='true' className={cn(EDITOR_LAYOUT_CLASS.WRITE_PANE, 'flex')}>
                <div className='flex shrink-0 flex-col gap-2 border-b border-border p-3.5'>
                    <div className='flex h-4 items-center justify-between'>
                        <Skeleton className='h-3 w-8' />
                        <Skeleton className='h-2.5 w-14' />
                    </div>
                    <Skeleton className='h-9 w-full' />
                </div>
                <div className='flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-muted/30'>
                    {[TOOLBAR_START_CELLS, TOOLBAR_END_CELLS].map((cells) => (
                        <div key={cells[0].key} className='flex shrink-0 items-stretch'>
                            {cells.map((cell) => (
                                <div key={cell.key} className={cn('flex items-center justify-center border-border', cell.className)}>
                                    <Skeleton className='size-3.5' />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <div className='flex min-h-96 flex-1 flex-col gap-2.5 bg-background px-3.5 py-3.5'>
                    {BODY_LINE_WIDTHS.map((width, index) => (
                        <Skeleton key={`${width}-${index}`} className={cn('h-3.5', width)} />
                    ))}
                </div>
                <div className='flex h-8 shrink-0 items-center justify-between border-t border-border bg-muted/20 px-3.5'>
                    <Skeleton className='h-2.5 w-24' />
                    <Skeleton className='h-2.5 w-20' />
                </div>
            </div>
            <div aria-hidden='true' className={cn(EDITOR_LAYOUT_CLASS.PREVIEW_PANE, 'hidden lg:flex')}>
                <div className={cn(EDITOR_LAYOUT_CLASS.PANE_BAR, EDITOR_LAYOUT_CLASS.PANE_BAR_VISIBILITY)}>
                    <Skeleton className='h-2.5 w-28' />
                </div>
                <div className='flex flex-col gap-4 p-4 sm:p-6'>
                    <Skeleton className='h-5 w-16' />
                    <div className='flex flex-col gap-2'>
                        <Skeleton className='h-7 w-full' />
                        <Skeleton className='h-7 w-3/5' />
                    </div>
                    <Skeleton className='h-3 w-40' />
                </div>
                <div className='flex flex-col gap-3 border-t border-border p-4 sm:p-6'>
                    {PROSE_LINE_WIDTHS.map((width, index) => (
                        <Skeleton key={`${width}-${index}`} className={cn('h-3.5', width)} />
                    ))}
                </div>
            </div>
            <div aria-hidden='true' className={cn(EDITOR_LAYOUT_CLASS.SETTINGS_PANE, 'hidden 2xl:flex')}>
                <div className={EDITOR_LAYOUT_CLASS.INSPECTOR_GRID}>
                    {INSPECTOR_SECTIONS.map((section) => (
                        <div key={section.key} className='flex flex-col bg-card'>
                            <div className='flex h-9 items-center gap-2.5 border-b border-border px-3.5'>
                                <Skeleton className='h-2.5 w-4' />
                                <Skeleton className='h-3 w-20' />
                            </div>
                            <div className='flex flex-col gap-4 p-3.5'>
                                {Array.from({ length: section.fieldCount }, (_, index) => (
                                    <div key={index} className='flex flex-col gap-1.5'>
                                        <Skeleton className='h-3 w-16' />
                                        <Skeleton className='h-8 w-full' />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
)
