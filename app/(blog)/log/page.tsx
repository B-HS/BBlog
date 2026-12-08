import { PageBar } from '@features/common/page-bar'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { LogMessageList } from '@widgets/log/log-message-list'
import { LogPageHeader } from '@widgets/log/log-page-header'

const LogPage = () => {
    return (
        <div className='flex min-h-0 flex-1 flex-col'>
            <PageBar label='LOG' title='Log' />
            <div className='flex min-h-0 flex-1 flex-col lg:flex-row'>
                <LogPageHeader />
                <LogMessageList />
            </div>
            <GoToTopRail />
        </div>
    )
}

export default LogPage
