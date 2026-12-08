export function DashboardSkeleton() {
  return (
    <>
      <div className="strip">
        {[1, 2, 3, 4].map((i) => (
          <div className="strip-cell" key={i}>
            <div className="skeleton skeleton-label" />
            <div className="skeleton skeleton-stat" />
          </div>
        ))}
      </div>

      <div className="path-panel">
        <div className="skeleton skeleton-line short" />
        <div className="path-rail">
          <div className="path-stage is-wide">
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
          <div className="path-link" aria-hidden="true" />
          <div className="path-stage">
            <div className="skeleton skeleton-line" />
          </div>
          <div className="path-link" aria-hidden="true" />
          <div className="path-stage is-wide">
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
        </div>
      </div>

      <div className="split">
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

        <div className="split-side">
          <div className="card">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
          </div>
          <div className="card">
            <div className="skeleton skeleton-block" />
          </div>
        </div>
      </div>
    </>
  )
}