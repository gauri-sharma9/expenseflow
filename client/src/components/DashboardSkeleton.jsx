export default function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded bg-gray-200" />
              <div className="h-9 w-9 rounded-lg bg-gray-200" />
            </div>
            <div className="mt-4 h-7 w-32 rounded bg-gray-200" />
            <div className="mt-2 h-3.5 w-20 rounded bg-gray-100" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
          <div className="h-5 w-40 rounded bg-gray-200" />
          <div className="mt-5 h-64 w-full rounded-lg bg-gray-100" />
        </div>

        <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div className="h-5 w-44 rounded bg-gray-200" />
            <div className="h-4 w-16 rounded bg-gray-200" />
          </div>
          <div className="mt-5 space-y-3">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 w-full rounded-lg bg-gray-100" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
