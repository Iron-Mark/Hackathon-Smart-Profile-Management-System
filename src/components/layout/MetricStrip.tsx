import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface MetricItem {
  label: string
  value: ReactNode
  hint?: string
}

export function MetricStrip ({ items, className }: { items: MetricItem[]; className?: string }) {
  const columns =
    items.length === 2
      ? 'grid-cols-2'
      : items.length === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 md:grid-cols-4'

  return (
    <div className={cn('grid gap-x-6 gap-y-4 sm:gap-y-6', columns, className)}>
      {items.map((item) => {
        return (
          <div key={item.label} className='min-w-0'>
            <p className='text-sm font-medium text-muted-foreground'>
              {item.label}
            </p>
            <div className='mt-1 text-2xl font-semibold tabular-nums text-foreground'>
              {item.value}
            </div>
            {item.hint ? <p className='mt-1 text-xs text-muted-foreground'>{item.hint}</p> : null}
          </div>
        )
      })}
    </div>
  )
}
