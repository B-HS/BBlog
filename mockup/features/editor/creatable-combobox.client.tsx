'use client'

import { useId, useState, type ChangeEvent, type FC, type KeyboardEvent, type Ref } from 'react'
import { Check, ChevronsUpDown, Plus } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { Popover, PopoverContent, PopoverTrigger } from '@sharpening/shadcn/components/popover'
import { cn } from '@sharpening/shadcn/lib/cn'

type CreatableComboboxOption = { value: number; label: string; count: number }

type CreatableComboboxProps = {
    id: string
    options: readonly CreatableComboboxOption[]
    selectedValues: readonly number[]
    triggerLabel: string | null
    placeholder: string
    searchPlaceholder: string
    emptyLabel: string
    ariaLabel: string
    isMultiple?: boolean
    isInvalid?: boolean
    describedBy?: string
    triggerRef?: Ref<HTMLButtonElement>
    onSelect: (value: number) => void
    onCreate: (label: string) => void
}

const CREATE_ROW_VALUE = -1
const ROW_CLASS_NAME =
    'flex h-7 w-full items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none transition-colors [&_svg]:block [&_svg]:shrink-0'

export const CreatableCombobox: FC<CreatableComboboxProps> = ({
    id,
    options,
    selectedValues,
    triggerLabel,
    placeholder,
    searchPlaceholder,
    emptyLabel,
    ariaLabel,
    isMultiple = false,
    isInvalid = false,
    describedBy,
    triggerRef,
    onSelect,
    onCreate,
}) => {
    const listboxId = useId()

    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(0)

    const trimmedQuery = query.trim()
    const normalizedQuery = trimmedQuery.toLowerCase()
    const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(normalizedQuery))
    const canCreate = trimmedQuery.length > 0 && !options.some((option) => option.label.toLowerCase() === normalizedQuery)
    const rowValues = [...filteredOptions.map((option) => option.value), ...(canCreate ? [CREATE_ROW_VALUE] : [])]
    const safeActiveIndex = rowValues.length > 0 ? Math.min(activeIndex, rowValues.length - 1) : -1
    const getRowId = (index: number) => `${listboxId}-row-${index}`

    const closeAfterChoice = () => {
        setQuery('')
        setActiveIndex(0)
        if (!isMultiple) setIsOpen(false)
    }

    const chooseRow = (rowValue: number) => {
        closeAfterChoice()

        if (rowValue === CREATE_ROW_VALUE) {
            onCreate(trimmedQuery)
            return
        }

        onSelect(rowValue)
    }

    const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value)
        setActiveIndex(0)
    }

    const moveActiveIndex = (nextIndex: number) => {
        setActiveIndex(nextIndex)
        document.getElementById(getRowId(nextIndex))?.scrollIntoView({ block: 'nearest' })
    }

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing) return

        const rowCount = rowValues.length
        const activeRowValue = rowValues[safeActiveIndex]

        if (event.key === 'ArrowDown' && rowCount > 0) {
            event.preventDefault()
            moveActiveIndex((safeActiveIndex + 1) % rowCount)
            return
        }

        if (event.key === 'ArrowUp' && rowCount > 0) {
            event.preventDefault()
            moveActiveIndex((safeActiveIndex - 1 + rowCount) % rowCount)
            return
        }

        if (event.key === 'Enter' && activeRowValue !== undefined) {
            event.preventDefault()
            chooseRow(activeRowValue)
        }
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    ref={triggerRef}
                    id={id}
                    type='button'
                    variant='outline'
                    role='combobox'
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-label={ariaLabel}
                    aria-invalid={isInvalid}
                    aria-describedby={describedBy}
                    className='w-full justify-between font-normal'>
                    <span className={cn('truncate leading-normal', !triggerLabel && 'text-muted-foreground')}>{triggerLabel ?? placeholder}</span>
                    <ChevronsUpDown aria-hidden='true' className='text-muted-foreground' />
                </Button>
            </PopoverTrigger>
            <PopoverContent align='start' className='w-(--radix-popover-trigger-width) min-w-56 p-0'>
                <Input
                    role='combobox'
                    aria-label={searchPlaceholder}
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete='list'
                    aria-activedescendant={safeActiveIndex >= 0 ? getRowId(safeActiveIndex) : undefined}
                    value={query}
                    placeholder={searchPlaceholder}
                    onChange={handleQueryChange}
                    onKeyDown={handleSearchKeyDown}
                    className='h-8 rounded-none border-0 border-b border-border px-2.5 text-xs'
                />
                <div id={listboxId} role='listbox' aria-label={ariaLabel} aria-multiselectable={isMultiple} className='max-h-56 overflow-y-auto p-1'>
                    {rowValues.length === 0 && <p className='px-2 py-3 text-center text-2xs text-muted-foreground'>{emptyLabel}</p>}
                    {filteredOptions.map((option, index) => {
                        const isSelected = selectedValues.includes(option.value)

                        return (
                            <button
                                key={option.value}
                                id={getRowId(index)}
                                type='button'
                                role='option'
                                tabIndex={-1}
                                aria-selected={isSelected}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => chooseRow(option.value)}
                                className={cn(ROW_CLASS_NAME, index === safeActiveIndex ? 'bg-muted text-foreground' : 'hover:bg-muted')}>
                                <Check aria-hidden='true' className={cn('size-3 text-signal', !isSelected && 'invisible')} />
                                <span className='min-w-0 flex-1 truncate leading-normal'>{option.label}</span>
                                <span
                                    className={cn(
                                        'font-mono text-2xs tabular-nums',
                                        option.count === 0 ? 'text-muted-foreground' : 'text-foreground',
                                    )}>
                                    {option.count}
                                </span>
                            </button>
                        )
                    })}
                    {canCreate && (
                        <button
                            id={getRowId(filteredOptions.length)}
                            type='button'
                            role='option'
                            tabIndex={-1}
                            aria-selected={false}
                            onMouseEnter={() => setActiveIndex(filteredOptions.length)}
                            onClick={() => chooseRow(CREATE_ROW_VALUE)}
                            className={cn(
                                ROW_CLASS_NAME,
                                filteredOptions.length === safeActiveIndex ? 'bg-muted text-foreground' : 'hover:bg-muted',
                            )}>
                            <Plus aria-hidden='true' className='size-3 text-muted-foreground' />
                            <span className='min-w-0 flex-1 truncate leading-normal'>&quot;{trimmedQuery}&quot; 추가</span>
                        </button>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
