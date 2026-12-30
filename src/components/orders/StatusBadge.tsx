import { cn } from '@/lib/utils'

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  PLACED: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-sky-100 text-sky-800',
  PACKING: 'bg-indigo-100 text-indigo-800',
  READY: 'bg-indigo-100 text-indigo-800',
  OUT_FOR_DELIVERY: 'bg-violet-100 text-violet-800',
  DELIVERED: 'bg-primary/10 text-primary',
  COMPLETED: 'bg-primary/10 text-primary',
  PARTIALLY_DELIVERED: 'bg-lime-100 text-lime-800',
  PARTIALLY_CANCELLED: 'bg-orange-100 text-orange-800',
  CANCELLED: 'bg-destructive/10 text-destructive',
  REJECTED: 'bg-destructive/10 text-destructive',
  ACTIVE: 'bg-primary/10 text-primary',
  SUSPENDED: 'bg-destructive/10 text-destructive',
  ELIGIBLE: 'bg-amber-100 text-amber-800',
  PAID: 'bg-primary/10 text-primary',
}

export const formatStatus = (value: string) =>
  value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase())

export default function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusStyles[status] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {formatStatus(status)}
    </span>
  )
}
