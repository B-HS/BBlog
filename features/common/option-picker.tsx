'use client'

import { useId, useState, type FC, type KeyboardEvent, type ReactNode } from 'react'
import { Check, ChevronsUpDown, Plus } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { Label } from '@sharpening/shadcn/components/label'
import { Popover, PopoverContent, PopoverTrigger } from '@sharpening/shadcn/components/popover'
import { cn } from '@sharpening/shadcn/lib/cn'

const ITEM_CLASS =
    'flex h-7 w-full items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none transition-colors [&_svg]:block [&_svg]:shrink-0'

type OptionPickerOption = { value: number; label: string }

type OptionPickerProps = {
    label: string
    placeholder: string
    searchPlaceholder: string
    emptyLabel: string
    options: readonly OptionPickerOption[]
    selectedValues: readonly number[]
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
    searchValue: string
    onSearchValueChange: (searchValue: string) => void
    onSelect: (value: number) => void
    onCreate: () => void
    isCreating: boolean
    children?: ReactNode
}

export const OptionPicker: FC<OptionPickerProps> = ({
    label,
    placeholder,
    searchPlaceholder,
    emptyLabel,
    options,
    selectedValues,
    isOpen,
    onOpenChange,
    searchValue,
    onSearchValueChange,
    onSelect,
    onCreate,
    isCreating,
    children,
}) => {
    const [activeIndex, setActiveIndex] = useState(0)
    const baseId = useId()

    const labelId = `${baseId}-label`
    const listboxId = `${baseId}-listbox`
    const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(searchValue.trim().toLowerCase()))
    const hasExactMatch = options.some((option) => option.label.toLowerCase() === searchValue.toLowerCase())
    const canCreate = searchValue.trim() !== '' && !hasExactMatch
    const createItemCount = canCreate ? 1 : 0
    const itemCount = createItemCount + filteredOptions.length
    const safeActiveIndex = itemCount > 0 ? Math.min(activeIndex, itemCount - 1) : -1
    const getItemId = (index: number) => `${baseId}-item-${index}`

    const handleOpenChange = (nextIsOpen: boolean) => {
        setActiveIndex(0)
        onOpenChange(nextIsOpen)
    }

    const handleMoveActiveIndex = (nextIndex: number) => {
        setActiveIndex(nextIndex)
        document.getElementById(getItemId(nextIndex))?.scrollIntoView({ block: 'nearest' })
    }

    const handleSelectActiveItem = () => {
        if (canCreate && safeActiveIndex === 0) {
            if (!isCreating) onCreate()
            return
        }

        const target = filteredOptions[safeActiveIndex - createItemCount]
        if (target) onSelect(target.value)
    }

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing) return

        if (event.key === 'ArrowDown' && itemCount > 0) {
            event.preventDefault()
            handleMoveActiveIndex((safeActiveIndex + 1) % itemCount)
            return
        }

        if (event.key === 'ArrowUp' && itemCount > 0) {
            event.preventDefault()
            handleMoveActiveIndex((safeActiveIndex - 1 + itemCount) % itemCount)
            return
        }

        if (event.key === 'Enter' && safeActiveIndex >= 0) {
            event.preventDefault()
            handleSelectActiveItem()
            return
        }

        if (event.key === 'Escape') {
            event.preventDefault()
            onOpenChange(false)
        }
    }

    return (
        <div className='flex min-w-0 flex-col gap-1.5'>
            <Label id={labelId}>{label}</Label>
            <Popover open={isOpen} onOpenChange={handleOpenChange}>
                <PopoverTrigger asChild>
                    <Button
                        type='button'
                        variant='outline'
                        role='combobox'
                        aria-expanded={isOpen}
                        aria-controls={listboxId}
                        aria-label={label}
                        className='h-auto min-h-8 w-full justify-between py-1'>
                        {children ?? <span className='text-muted-foreground'>{placeholder}</span>}
                        <ChevronsUpDown className='size-3.5 text-muted-foreground' />
                    </Button>
                </PopoverTrigger>
                <PopoverContent align='start' className='w-(--radix-popover-trigger-width) min-w-56 p-0'>
                    <Input
                        role='combobox'
                        aria-label={searchPlaceholder}
                        aria-expanded={isOpen}
                        aria-controls={listboxId}
                        aria-autocomplete='list'
                        aria-activedescendant={safeActiveIndex >= 0 ? getItemId(safeActiveIndex) : undefined}
                        value={searchValue}
                        onChange={(event) => {
                            onSearchValueChange(event.target.value)
                            setActiveIndex(0)
                        }}
                        onKeyDown={handleSearchKeyDown}
                        placeholder={searchPlaceholder}
                        className='h-8 rounded-none border-0 border-b border-border px-2.5 text-xs'
                    />
                    <div id={listboxId} role='listbox' aria-labelledby={labelId} className='max-h-48 overflow-y-auto p-1'>
                        {canCreate && (
                            <button
                                id={getItemId(0)}
                                type='button'
                                role='option'
                                tabIndex={-1}
                                aria-selected={false}
                                disabled={isCreating}
                                onMouseDown={(event) => event.preventDefault()}
                                onMouseEnter={() => setActiveIndex(0)}
                                onClick={onCreate}
                                className={cn(
                                    ITEM_CLASS,
                                    'text-signal disabled:opacity-40 [&_svg]:size-3.5',
                                    safeActiveIndex === 0 ? 'bg-muted' : 'hover:bg-muted',
                                )}>
                                <Plus />
                                <span>&quot;{searchValue}&quot; 추가</span>
                            </button>
                        )}
                        {filteredOptions.map((option, optionIndex) => {
                            const index = optionIndex + createItemCount
                            const isSelected = selectedValues.includes(option.value)

                            return (
                                <button
                                    key={option.value}
                                    id={getItemId(index)}
                                    type='button'
                                    role='option'
                                    tabIndex={-1}
                                    aria-selected={isSelected}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => onSelect(option.value)}
                                    className={cn(
                                        ITEM_CLASS,
                                        'justify-between',
                                        index === safeActiveIndex ? 'bg-muted text-foreground' : 'hover:bg-muted',
                                    )}>
                                    <span className='truncate leading-normal'>{option.label}</span>
                                    {isSelected && <Check className='size-3 text-signal' />}
                                </button>
                            )
                        })}
                        {itemCount === 0 && <p className='px-2 py-3 text-center text-2xs text-muted-foreground'>{emptyLabel}</p>}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
