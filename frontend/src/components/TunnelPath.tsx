import { RouteStatus } from '../api'
import { Icon } from './Icons'

/**
 * The one rich moment on the overview: the route a request takes, drawn as it
 * actually travels — hostname in, edge tunnel, service out.
 */
export function TunnelPath({
  routes,
  tunnel,
  running,
}: {
  routes: RouteStatus[]
  tunnel: string
  running: boolean
}) {
  const catchAll = routes.find((r) => r.isCatchAll)
  const named = routes.filter((r) => !r.isCatchAll)

  return (
    <div className="path-panel">
      <div className="path-head">
        <h3 className="section-title">Ingress path</h3>
        <span className="stat-note">
          {named.filter((r) => r.serviceUp).length} up · {named.length - named.filter((r) => r.serviceUp).length} down
        </span>
      </div>

      <div className="path-rail">
        <div className="path-stage is-wide">
          <div className="path-stage-label">
            <Icon name="globe" />
            Hostnames
          </div>
          <div className="path-stage-body">
            {named.map((route) => (
              <div
                key={route.hostname}
                className={`path-entry ${route.serviceUp ? 'is-up' : 'is-down'}`}
                title={`${route.hostname} → ${route.service}`}
              >
                <span className="path-entry-host">{route.hostname}</span>
                {route.port > 0 && <span className="path-entry-port">:{route.port}</span>}
              </div>
            ))}
            {named.length === 0 && <div className="path-entry is-catchall">No routes</div>}
          </div>
        </div>

        <div className="path-link" aria-hidden="true" />

        <div className="path-stage">
          <div className="path-stage-label">
            <Icon name="tunnel" />
            Tunnel
          </div>
          <div className="path-stage-body">
            <div className={`path-tunnel ${running ? 'is-up' : 'is-down'}`}>
              <span>{tunnel || 'unnamed'}</span>
              <span className="path-tunnel-state">
                <span className="status-dot" />
                {running ? 'Running' : 'Stopped'}
              </span>
            </div>
          </div>
        </div>

        <div className="path-link" aria-hidden="true" />

        <div className="path-stage is-wide">
          <div className="path-stage-label">
            <Icon name="box" />
            Services
          </div>
          <div className="path-stage-body">
            {named.map((route) => (
              <div
                key={route.hostname}
                className={`path-entry ${route.serviceUp ? 'is-up' : 'is-down'}`}
                title={route.container?.status ?? route.service}
              >
                <span className="path-entry-host">{route.service}</span>
                {route.container && (
                  <span className="path-entry-port">{route.container.state}</span>
                )}
              </div>
            ))}
            {catchAll && (
              <div className="path-entry is-catchall" title={catchAll.service}>
                <span className="path-entry-host">catch-all</span>
                <span className="path-entry-port">{catchAll.service}</span>
              </div>
            )}
            {named.length === 0 && !catchAll && <div className="path-entry is-catchall">No services</div>}
          </div>
        </div>
      </div>
    </div>
  )
}