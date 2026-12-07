export function DashboardSkeleton() {
  return (
    <>
      <div className="card-grid">
        {[1, 2, 3, 4].map((i) => (
          <div className="card" key={i}>
            <div className="skeleton skeleton-label" />
            <div className="skeleton skeleton-stat" />
          </div>
        ))}
      </div>

      <div className="card card-flush table-wrap">
        <table>
          <thead>
            <tr>
              <th>Hostname</th>
              <th>Service</th>
              <th>Status</th>
              <th>Docker</th>
              <th>Compose</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i}>
                <td>
                  <div className="skeleton skeleton-cell wide" />
                </td>
                <td>
                  <div className="skeleton skeleton-cell" />
                </td>
                <td>
                  <div className="skeleton skeleton-badge" />
                </td>
                <td>
                  <div className="skeleton skeleton-cell" />
                </td>
                <td>
                  <div className="skeleton skeleton-cell" />
                </td>
                <td>
                  <div className="skeleton skeleton-actions" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line short" />
      </div>
    </>
  )
}