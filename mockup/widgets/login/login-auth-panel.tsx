import Link from 'next/link'
import { ArrowLeft, LogOut, TriangleAlert } from 'lucide-react'
import type { FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Typography } from '@sharpening/shadcn/components/typography'
import { GithubIcon } from '@entities/github-icon'
import type { SessionUser } from '@entities/session.type'
import { appendViewerQuery } from '@features/login/append-viewer-query'
import { buildLoginPath } from '@features/login/build-login-path'
import { RetryButton } from '@features/state/retry-button.client'
import { LOGIN_FACTS } from '@widgets/login/login-benefits.constant'

const TITLE_ID = 'login-title'
const SIGNED_IN_VIEWER = 'user'
const SIGNED_OUT_VIEWER = 'guest'

type LoginAuthPanelProps = {
    user: SessionUser | null
    nextPath: string
    isError: boolean
}

export const LoginAuthPanel: FC<LoginAuthPanelProps> = ({ user, nextPath, isError }) => (
    <section data-slot='login-auth' aria-labelledby={TITLE_ID} className='flex min-w-0 flex-col justify-between bg-card'>
        <div>
            <div data-slot='login-auth-bar' className='flex h-9 shrink-0 items-center gap-2.5 border-b border-border px-3.5'>
                <Typography asChild variant='eyebrow' className='shrink-0 font-mono'>
                    <span>AUTH</span>
                </Typography>
                <span className='text-xs leading-normal font-semibold text-foreground'>GitHub 계정</span>
            </div>
            <div className='flex flex-col gap-4 px-3.5 py-5 sm:py-6'>
                <div className='flex flex-col gap-2'>
                    <Typography variant='display' id={TITLE_ID}>
                        로그인
                    </Typography>
                    <p className='max-w-md text-xs leading-relaxed text-muted-foreground'>
                        댓글을 쓰려면 GitHub 계정으로 로그인하세요. 댓글에는 이름과 프로필 이미지만 보입니다.
                    </p>
                </div>
                {isError ? (
                    <Alert variant='destructive' data-slot='login-error' className='max-w-md px-4 py-3.5'>
                        <AlertTitle>
                            <TriangleAlert aria-hidden='true' className='text-destructive' />
                            로그인하지 못했습니다
                        </AlertTitle>
                        <AlertDescription>GitHub 인증을 마치지 못했습니다. 잠시 뒤 다시 시도해 주세요.</AlertDescription>
                        <div data-slot='login-error-actions' className='mt-2.5 flex'>
                            <RetryButton />
                        </div>
                    </Alert>
                ) : null}
                {user ? (
                    <Alert data-slot='login-signed-in' className='max-w-md px-4 py-3.5'>
                        <AlertTitle>{user.name}(으)로 로그인되어 있습니다</AlertTitle>
                        <AlertDescription>돌아가거나 로그아웃할 수 있습니다.</AlertDescription>
                    </Alert>
                ) : null}
                <div className='flex flex-col gap-2 sm:flex-row'>
                    {user ? (
                        <>
                            <Button asChild size='lg'>
                                <Link href={nextPath}>
                                    <ArrowLeft aria-hidden='true' />
                                    돌아가기
                                </Link>
                            </Button>
                            <Button asChild variant='outline' size='lg'>
                                <a href={appendViewerQuery(buildLoginPath(nextPath), SIGNED_OUT_VIEWER)} data-slot='login-logout'>
                                    <LogOut aria-hidden='true' />
                                    로그아웃
                                </a>
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button asChild size='lg'>
                                <a href={appendViewerQuery(nextPath, SIGNED_IN_VIEWER)} data-slot='login-github'>
                                    <GithubIcon aria-hidden='true' />
                                    GitHub로 계속하기
                                </a>
                            </Button>
                            <Button asChild variant='outline' size='lg'>
                                <Link href={nextPath}>
                                    <ArrowLeft aria-hidden='true' />
                                    돌아가기
                                </Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
        <dl className='grid grid-cols-3 border-t border-border bg-muted/20'>
            {LOGIN_FACTS.map((fact) => (
                <div key={fact.id} className='flex min-w-0 flex-col gap-0.5 border-s border-border px-3.5 py-2.5 first:border-s-0'>
                    <dt className='sp-eyebrow truncate'>{fact.label}</dt>
                    <dd className='truncate text-xs leading-normal font-semibold text-foreground'>{fact.value}</dd>
                </div>
            ))}
        </dl>
    </section>
)
