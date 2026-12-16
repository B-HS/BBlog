'use client'

import { ArchiveRestore, Copy, HardDriveDownload, X } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { formatDateTime, formatKstIso } from '@lib/format/date'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorBackupAlert: FC = () => {
    const { backupOffer, operation, restoreBackup, copyBackup, dismissBackup } = useEditorSession()

    if (!backupOffer) return null

    return (
        <EditorNotice
            slot='editor-backup-alert'
            variant='info'
            icon={<HardDriveDownload aria-hidden='true' className='text-muted-foreground' />}
            title='저장되지 않은 입력이 이 브라우저에 남아 있습니다'
            description={
                <>
                    <time dateTime={formatKstIso(backupOffer.savedAt)} className='font-mono text-foreground tabular-nums'>
                        {formatDateTime(backupOffer.savedAt)}
                    </time>{' '}
                    에 백업한 입력이 서버에 저장된 내용과 다릅니다.{' '}
                    {backupOffer.isInputStarted
                        ? '새로 입력을 시작해 복원하면 지금 입력을 덮으므로 복원할 수 없습니다. 필요한 부분은 복사해 옮기고, 버리면 이 백업은 사라집니다.'
                        : '복원하면 편집기에 채운 뒤 자동으로 저장합니다.'}
                </>
            }
            actions={
                <>
                    {backupOffer.isInputStarted ? (
                        <Button type='button' variant='outline' size='sm' onClick={copyBackup}>
                            <Copy aria-hidden='true' />
                            제목 · 본문 복사
                        </Button>
                    ) : (
                        <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={restoreBackup}>
                            <ArchiveRestore aria-hidden='true' />
                            복원
                        </Button>
                    )}
                    <Button type='button' variant='ghost' size='sm' onClick={dismissBackup}>
                        <X aria-hidden='true' />
                        버리기
                    </Button>
                </>
            }
        />
    )
}
