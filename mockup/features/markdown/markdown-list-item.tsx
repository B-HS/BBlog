import type { ComponentProps, FC } from 'react'
import type { Element, ElementContent } from 'hast'
import { cn } from '@sharpening/shadcn/lib/cn'

type MarkdownListItemProps = ComponentProps<'li'> & { node?: Element }

const TASK_ITEM_CLASS_NAME = 'task-list-item'

const isCheckedInput = (child: ElementContent) => child.type === 'element' && child.tagName === 'input' && child.properties.checked === true

export const MarkdownListItem: FC<MarkdownListItemProps> = ({ node, ...props }) => {
    const classNames = node?.properties.className
    const isTaskItem = Array.isArray(classNames) && classNames.includes(TASK_ITEM_CLASS_NAME)
    const leadParagraph = node?.children.find((child) => child.type === 'element')
    const isChecked =
        isTaskItem &&
        Boolean(node?.children.some(isCheckedInput) || (leadParagraph?.type === 'element' && leadParagraph.children.some(isCheckedInput)))

    return (
        <li
            {...props}
            className={cn(
                '[&>ol]:mt-1.5 [&>p+p]:mt-1.5 [&>ul]:mt-1.5',
                isTaskItem && 'relative -ms-5 list-none ps-6',
                isChecked && 'text-muted-foreground line-through',
            )}
        />
    )
}
