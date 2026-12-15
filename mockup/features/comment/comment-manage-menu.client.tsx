'use client'

import { Ellipsis, Lock, Trash2 } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'

type CommentManageMenuProps = {
    authorName: string
    isSecret: boolean
    isBusy: boolean
    onMakeSecret: () => void
    onRequestDelete: () => void
}

export const CommentManageMenu: FC<CommentManageMenuProps> = ({ authorName, isSecret, isBusy, onMakeSecret, onRequestDelete }) => (
    <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <Button type='button' variant='ghost' size='icon-xs' disabled={isBusy} aria-label={`${authorName} 님의 댓글 관리`}>
                <Ellipsis aria-hidden='true' />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='min-w-40'>
            <DropdownMenuLabel>관리</DropdownMenuLabel>
            {isSecret ? null : (
                <DropdownMenuItem data-action='make-secret' onSelect={onMakeSecret}>
                    <Lock aria-hidden='true' />
                    비밀로 전환
                </DropdownMenuItem>
            )}
            {isSecret ? null : <DropdownMenuSeparator />}
            <DropdownMenuItem data-action='delete-comment' onSelect={onRequestDelete} className='text-destructive focus:text-destructive'>
                <Trash2 aria-hidden='true' />
                삭제
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
)
