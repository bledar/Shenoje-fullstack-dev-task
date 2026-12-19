// The three states every view needs (see "States" in design/mockup.html).

export function LoadingState({ rows = 3 }) {
  const widths = ['w-2/3', 'w-1/2', 'w-3/4'];
  return (
    <div className="space-y-3 p-6" role="status" aria-label="Duke u ngarkuar">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`h-4 animate-pulse rounded bg-slate-200 ${widths[i % widths.length]}`} />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="grid h-44 place-items-center p-4 text-center">
      <div>
        <p className="font-medium">{title}</p>
        {children && <p className="mt-1 text-sm text-slate-500">{children}</p>}
      </div>
    </div>
  );
}

// `error` is an ApiError: its message comes from the API and is shown as-is.
// "Provo përsëri" only for errors that retrying can fix (network, 5xx).
export function ErrorState({ error, onRetry, title = 'Diçka shkoi keq', children }) {
  const canRetry = onRetry && !(error?.status >= 400 && error?.status < 500);
  return (
    <div className="grid h-44 place-items-center p-4 text-center" role="alert">
      <div>
        <p className="font-medium text-red-600">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{error?.message}</p>
        {canRetry && (
          <button type="button"
            onClick={() => onRetry()}
            className="mt-3 rounded-md border border-slate-200 px-3 py-1 text-sm hover:bg-slate-50"
          >
            Provo përsëri
          </button>
        )}
        {children && <div className="mt-3 text-sm">{children}</div>}
      </div>
    </div>
  );
}
