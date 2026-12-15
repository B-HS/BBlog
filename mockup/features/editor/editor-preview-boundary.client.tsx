'use client'

import { Component, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'

type EditorPreviewBoundaryProps = { resetKey: string; children: ReactNode }
type EditorPreviewBoundaryState = { hasError: boolean; renderedKey: string }

export class EditorPreviewBoundary extends Component<EditorPreviewBoundaryProps, EditorPreviewBoundaryState> {
    state: EditorPreviewBoundaryState = { hasError: false, renderedKey: this.props.resetKey }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    static getDerivedStateFromProps(props: EditorPreviewBoundaryProps, state: EditorPreviewBoundaryState) {
        if (props.resetKey === state.renderedKey) return null

        return { hasError: false, renderedKey: props.resetKey }
    }

    render() {
        if (!this.state.hasError) return this.props.children

        return (
            <Alert variant='warning' className='max-w-4xl gap-1.5'>
                <p className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <TriangleAlert aria-hidden='true' className='text-warning' />
                    미리보기를 그리지 못했습니다
                </p>
                <AlertDescription>이미지 주소처럼 아직 끝나지 않은 문법이 있는지 확인해 주세요. 본문을 고치면 다시 그립니다.</AlertDescription>
            </Alert>
        )
    }
}
