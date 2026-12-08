import { Button } from '@sharpening/shadcn/components/button'
import { ArrowUpLeftFromSquareIcon, BirdIcon } from 'lucide-react'
import Link from 'next/link'
import { FC } from 'react'

const NotFound: FC = () => {
    return (
        <main className='flex min-h-44 flex-1 flex-col items-center justify-center gap-2.5 p-6 text-center text-balance'>
            <div className='grid size-14 place-items-center text-muted-foreground'>
                <BirdIcon className='size-6' aria-hidden='true' />
            </div>
            <h1 className='text-sm font-semibold text-foreground'>Not Found</h1>
            <p className='max-w-xs text-xs leading-relaxed text-muted-foreground'>Could not find requested page</p>
            <div className='mt-1'>
                <Button asChild>
                    <Link href='/'>
                        <ArrowUpLeftFromSquareIcon aria-hidden='true' />
                        <span>Back to Home</span>
                    </Link>
                </Button>
            </div>
        </main>
    )
}

export default NotFound
