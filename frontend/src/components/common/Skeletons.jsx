export const CardSkeleton = () => (
  <div className="card p-5 flex flex-col gap-4" style={{ background:'var(--bg-card)' }}>
    <div className="flex gap-2"><div className="skeleton h-6 w-24 rounded-full" /></div>
    <div className="flex flex-col gap-2">
      <div className="skeleton h-5 w-full rounded" />
      <div className="skeleton h-5 w-3/4 rounded" />
      <div className="skeleton h-4 w-full rounded mt-1" />
      <div className="skeleton h-4 w-5/6 rounded" />
    </div>
    <div className="flex flex-col gap-2">
      <div className="skeleton h-3 w-40 rounded" />
      <div className="skeleton h-3 w-32 rounded" />
    </div>
    <div className="flex gap-4 pt-3" style={{ borderTop:'1px solid var(--border-color)' }}>
      <div className="skeleton h-3 w-12 rounded" />
      <div className="skeleton h-3 w-12 rounded" />
    </div>
  </div>
)

export const StatCardSkeleton = () => (
  <div className="stat-card">
    <div className="flex items-start justify-between">
      <div className="flex flex-col gap-2">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-8 w-16 rounded" />
      </div>
      <div className="skeleton h-11 w-11 rounded-xl" />
    </div>
  </div>
)

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="card overflow-hidden">
    <div className="p-4" style={{ borderBottom:'1px solid var(--border-color)' }}>
      <div className="skeleton h-5 w-40 rounded" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-5 py-4"
        style={{ borderBottom: i < rows-1 ? '1px solid var(--border-color)' : 'none' }}>
        <div className="skeleton h-9 w-9 rounded-full flex-shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="skeleton h-4 w-48 rounded" />
          <div className="skeleton h-3 w-32 rounded" />
        </div>
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-8 w-24 rounded-lg" />
      </div>
    ))}
  </div>
)

export default CardSkeleton
