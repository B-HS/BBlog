import { LogInfoList as SharpeningLogInfoList } from '@sharpening/shadcn/components/log-info-list'
import dayjs from 'dayjs'
import { Briefcase, Calendar, Link2, MapPin } from 'lucide-react'
import type { FC } from 'react'

const GITHUB_PROFILE_URL = 'https://github.com/B-HS'

type LogInfoListProps = {
    logInfo: {
        createdAt: Date
        location: string
    }
}

export const LogInfoList: FC<LogInfoListProps> = ({ logInfo }) => {
    return (
        <SharpeningLogInfoList
            className='border-0 border-b border-border'
            items={[
                { id: 'job', icon: <Briefcase />, value: 'Frontend Developer' },
                { id: 'started', icon: <Calendar />, value: `Log started from ${dayjs(logInfo.createdAt).format('YYYY. MM. DD')}` },
                { id: 'github', icon: <Link2 />, value: GITHUB_PROFILE_URL, href: GITHUB_PROFILE_URL, isMono: true },
                { id: 'location', icon: <MapPin />, value: logInfo.location || 'Unknown' },
            ]}
        />
    )
}
