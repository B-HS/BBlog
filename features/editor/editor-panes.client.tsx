'use client'

import type { FC, ReactNode } from 'react'
import { useFormState } from 'react-hook-form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@sharpening/shadcn/components/tabs'
import { cn } from '@sharpening/shadcn/lib/cn'
import { EDITOR_TABS, SPLIT_LAYOUT_MEDIA_QUERY } from '@features/editor/editor.constant'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { EDITOR_LAYOUT_CLASS, EDITOR_PANE_VISIBILITY, EDITOR_TAB_CLASS } from '@features/editor/editor-layout-class.constant'
import { useEditorSession } from '@features/editor/use-editor-session'
import { useMediaQuery } from '@features/editor/use-media-query'

type EditorPanesProps = {
    write: ReactNode
    preview: ReactNode
    settings: ReactNode
}

const ERROR_MARK = (
    <>
        <span aria-hidden='true' className='size-1.5 shrink-0 bg-destructive' />
        <span className='sr-only'>오류 있음</span>
    </>
)

export const EditorPanes: FC<EditorPanesProps> = ({ write, preview, settings }) => {
    const { errors } = useFormState<EditorFormValues>()
    const { activeTab, setActiveTab, scheduleError } = useEditorSession()
    const isSplitLayout = useMediaQuery(SPLIT_LAYOUT_MEDIA_QUERY)

    const tabValue = isSplitLayout && activeTab === 'write' ? 'preview' : activeTab
    const paneVisibility = EDITOR_PANE_VISIBILITY[activeTab]
    const hasWriteError = Boolean(errors.title ?? errors.description)
    const hasSettingsError = Boolean(errors.categoryId ?? errors.tagIds ?? scheduleError)

    const handleTabChange = (value: string) => {
        const nextTab = EDITOR_TABS.find((tab) => tab === value)
        if (nextTab) setActiveTab(nextTab)
    }

    return (
        <Tabs value={tabValue} onValueChange={handleTabChange} className={EDITOR_LAYOUT_CLASS.GRID}>
            <TabsList aria-label='편집 화면' className={EDITOR_LAYOUT_CLASS.TAB_LIST}>
                <TabsTrigger value='write' data-slot='editor-tab-write' className={EDITOR_TAB_CLASS.WRITE}>
                    작성
                    {hasWriteError && ERROR_MARK}
                </TabsTrigger>
                <TabsTrigger value='preview' data-slot='editor-tab-preview' className={EDITOR_TAB_CLASS.PREVIEW}>
                    미리보기
                </TabsTrigger>
                <TabsTrigger value='settings' data-slot='editor-tab-settings' className={EDITOR_TAB_CLASS.SETTINGS}>
                    설정
                    {hasSettingsError && ERROR_MARK}
                </TabsTrigger>
            </TabsList>
            <TabsContent forceMount value='write' className={cn(EDITOR_LAYOUT_CLASS.WRITE_PANE, paneVisibility.write)}>
                {write}
            </TabsContent>
            <TabsContent forceMount value='preview' className={cn(EDITOR_LAYOUT_CLASS.PREVIEW_PANE, paneVisibility.preview)}>
                {preview}
            </TabsContent>
            <TabsContent forceMount value='settings' className={cn(EDITOR_LAYOUT_CLASS.SETTINGS_PANE, paneVisibility.settings)}>
                {settings}
            </TabsContent>
        </Tabs>
    )
}
