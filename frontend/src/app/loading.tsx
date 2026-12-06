export default function Loading() {
  return (
    <main className="skeleton-page" aria-busy="true">
      <span className="skeleton-screen-reader-only" role="status">Loading page content</span>
      <div className="skeleton-page-heading" aria-hidden="true">
        <div className="skeleton-placeholder skeleton-line skeleton-line-short" />
        <div className="skeleton-placeholder skeleton-line skeleton-line-title" />
      </div>
      <div className="skeleton-card-grid" aria-hidden="true">
        {[0, 1, 2].map((card) => (
          <article className="card skeleton-card" key={card}>
            <div className="skeleton-card-header">
              <div className="skeleton-placeholder skeleton-avatar" />
              <div className="skeleton-profile-lines">
                <div className="skeleton-placeholder skeleton-line skeleton-line-medium" />
                <div className="skeleton-placeholder skeleton-line skeleton-line-short" />
              </div>
            </div>
            <div className="skeleton-placeholder skeleton-image" />
            <div className="skeleton-text-lines">
              <div className="skeleton-placeholder skeleton-line skeleton-line-full" />
              <div className="skeleton-placeholder skeleton-line skeleton-line-medium" />
              <div className="skeleton-placeholder skeleton-line skeleton-line-short" />
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
