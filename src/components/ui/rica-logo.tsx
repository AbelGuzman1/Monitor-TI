import { cn } from '@/lib/utils'

interface RicaLogoProps {
  collapsed?: boolean
  onDark?: boolean
  className?: string
}

/**
 * Logotipo oficial de Rica.
 * Respeta proporciones originales, colores oficiales y área de protección.
 */
export function RicaLogo({
  collapsed = false,
  onDark = false,
  className,
}: RicaLogoProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 select-none py-1',
        collapsed && 'justify-center',
        className
      )}
    >
      <img
        src="/logorica1.png"
        alt="Rica"
        className={cn(
          'object-contain shrink-0',
          collapsed ? 'h-8 w-8' : 'h-10 w-auto max-w-[120px]'
        )}
      />
      {!collapsed && (
        <span
          className={cn(
            'border-l pl-2.5 text-xs font-semibold tracking-tight',
            onDark
              ? 'border-white/25 text-white/95'
              : 'border-[var(--border)] text-[var(--muted-foreground)]'
          )}
        >
          Support Hub
        </span>
      )}
    </div>
  )
}
