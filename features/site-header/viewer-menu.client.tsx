'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarClock, Check, ChevronDown, EyeOff, FileDiff, FilePenLine, LogOut, Settings } from 'lucide-react'
import { useState, type FC } from 'react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { SessionUser } from '@lib/auth/session.schema'
import { adminPostCountsQueryOptions } from '@entities/post.client'
import { signOutAndRefresh } from '@entities/session.client'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const ARTICLE_PATH = '/article'
const HOME_PATH = '/'
const SETTINGS_PATH = '/settings'
const STATUS_QUERY_KEY = 'status'
const EDITOR_PATH_PATTERN = /^\/(write|edit\/|preview\/|settings$)/
const INITIALS_MAX_LENGTH = 2
const SIGN_OUT_FAILED_MESSAGE = '로그아웃하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'

const ADMIN_STATUS_LINKS = [
    { status: 'draft', label: '초안', Icon: FilePenLine, countKey: 'draft' },
    { status: 'scheduled', label: '예약', Icon: CalendarClock, countKey: 'scheduled' },
    { status: 'revising', label: '작업본', Icon: FileDiff, countKey: 'revising' },
    { status: 'hidden', label: '숨김 글', Icon: EyeOff, countKey: 'hidden' },
] as const

type ViewerMenuProps = { user: SessionUser; isAdmin: boolean }

const readInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, INITIALS_MAX_LENGTH)

const readCurrentStatus = () => (window.location.pathname === ARTICLE_PATH ? new URLSearchParams(window.location.search).get(STATUS_QUERY_KEY) : null)

export const ViewerMenu: FC<ViewerMenuProps> = ({ user, isAdmin }) => {
    const [currentStatus, setCurrentStatus] = useState<string | null>(null)

    const router = useRouter()
    const pathname = usePathname()
    const queryClient = useQueryClient()

    const initials = readInitials(user.name)

    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen) setCurrentStatus(readCurrentStatus())
    }

    const handleSignOut = async () => {
        const refreshTarget = EDITOR_PATH_PATTERN.test(pathname) ? { refresh: () => router.replace(HOME_PATH) } : router

        try {
            await signOutAndRefresh(queryClient, refreshTarget)
        } catch {
            toast.error(SIGN_OUT_FAILED_MESSAGE)
        }
    }

    const { data: adminPostCounts } = useQuery({ ...adminPostCountsQueryOptions(), enabled: isAdmin })

    return (
        <DropdownMenu onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label={`계정 메뉴, ${user.name}`}
                    className={cn(SITE_TRACK.TEXT, 'group/viewer border-s border-border', HEADER_CELL_STATE_CLASS.IDLE)}>
                    <Avatar className='size-6'>
                        {user.image ? <AvatarImage src={user.image} alt='' /> : null}
                        <AvatarFallback className='text-3xs'>{initials}</AvatarFallback>
                    </Avatar>
                    <span aria-hidden='true' className='hidden sm:flex'>
                        <ChevronDown className='size-3 transition-transform duration-180 group-data-[state=open]/viewer:rotate-180' />
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-64'>
                <div className='flex items-center gap-2.5 px-2 py-2'>
                    <Avatar className='size-8'>
                        {user.image ? <AvatarImage src={user.image} alt='' /> : null}
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-1 flex-col gap-1'>
                        <p className='flex min-w-0 items-center gap-1.5'>
                            <span className='truncate text-xs leading-normal font-medium text-foreground'>{user.name}</span>
                            {isAdmin ? (
                                <Badge variant='outline' className='font-mono'>
                                    ADMIN
                                </Badge>
                            ) : null}
                        </p>
                        <p className='truncate text-2xs leading-normal text-muted-foreground'>{user.email}</p>
                    </div>
                </div>
                <DropdownMenuSeparator />
                {isAdmin ? (
                    <>
                        <DropdownMenuGroup>
                            {ADMIN_STATUS_LINKS.map(({ status, label, Icon, countKey }) => {
                                const isCurrent = currentStatus === status

                                return (
                                    <DropdownMenuItem key={status} asChild>
                                        <Link href={`${ARTICLE_PATH}?${STATUS_QUERY_KEY}=${status}`} aria-current={isCurrent ? 'page' : undefined}>
                                            <Icon aria-hidden='true' className='text-muted-foreground' />
                                            <span>{label}</span>
                                            {adminPostCounts ? (
                                                <CountText value={adminPostCounts[countKey]} unit='편' className='ms-auto' />
                                            ) : (
                                                <span aria-hidden='true' className='ms-auto' />
                                            )}
                                            <Check aria-hidden='true' className={cn(!isCurrent && 'invisible')} />
                                        </Link>
                                    </DropdownMenuItem>
                                )
                            })}
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={SETTINGS_PATH} aria-current={pathname === SETTINGS_PATH ? 'page' : undefined}>
                                <Settings aria-hidden='true' className='text-muted-foreground' />
                                <span>사이트 설정</span>
                                <Check aria-hidden='true' className={cn('ms-auto', pathname !== SETTINGS_PATH && 'invisible')} />
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                ) : null}
                <DropdownMenuItem onSelect={handleSignOut}>
                    <LogOut aria-hidden='true' className='text-muted-foreground' />
                    로그아웃
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
