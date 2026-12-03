export function RequestProgressSkeleton() {
  return (
    <div className="space-y-6">
      <div className="surface-card space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 rounded-md skeleton-rica" />
          <div className="h-7 w-14 rounded-md skeleton-rica" />
        </div>
        <div className="h-1.5 w-full rounded-full skeleton-rica" />
        <div className="grid grid-cols-6 gap-2 py-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="h-11 w-11 rounded-full skeleton-rica" />
              <div className="h-3 w-16 rounded skeleton-rica" />
            </div>
          ))}
        </div>
        <div className="h-24 w-full rounded-xl skeleton-rica" />
      </div>

      <div className="request-metrics">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-[104px] rounded-[14px] skeleton-rica" />
        ))}
      </div>

      <div className="surface-card space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="h-8 w-8 rounded-full skeleton-rica shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 rounded skeleton-rica" />
              <div className="h-3 w-full rounded skeleton-rica" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
