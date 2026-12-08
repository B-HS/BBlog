'use client'

import { authClient } from '@lib/auth/auth-client'
import { Button } from '@sharpening/shadcn/components/button'
import { Card, CardContent, CardHeader } from '@sharpening/shadcn/components/card'
import { Github } from '@ui/icons/github'
import { Home } from 'lucide-react'
import Link from 'next/link'
import { FC } from 'react'

const LoginPage: FC = () => {
    const { signIn } = authClient
    return (
        <main className='flex flex-1 flex-col items-center justify-center bg-background p-4'>
            <Card className='w-full max-w-sm'>
                <CardHeader>
                    <h1 className='text-sm font-semibold tracking-tight text-foreground'>Login</h1>
                </CardHeader>
                <CardContent className='flex flex-col gap-2'>
                    <Button variant='outline' size='lg' onClick={() => signIn.social({ provider: 'github', callbackURL: window.location.origin })}>
                        <Github className='size-3.5' />
                        <span>Login with GitHub</span>
                    </Button>
                    <Button asChild variant='default' size='lg'>
                        <Link href='/'>
                            <Home />
                            <span>Back to Home</span>
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </main>
    )
}

export default LoginPage
