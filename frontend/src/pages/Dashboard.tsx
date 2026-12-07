import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, Overview, RouteStatus, TunnelDetails } from '../api'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { Icon } from '../components/Icons'

type SortKey = 'hostname' | 'service' | 'status' | 'docker' | 'compose'
type SortDir = 'asc' | 'desc'

function dockerLabel(route: RouteStatus) {
  if (route.container) return route.container.name
  if (route.port) return `No container on :${route.port}`
  return ''
}

function composeLabel(route: RouteStatus) {
  if (!route.compose) return ''
  return `${route.compose.project}/${route.compose.name}`
}

function compareRoutes(a: RouteStatus, b: RouteStatus, key: SortKey, dir: SortDir) {
  if (a.isCatchAll !== b.isCatchAll) {
    return a.isCatchAll ? 1 : -1
  }

  let cmp = 0
  switch (key) {
    case 'hostname':
      cmp = a.hostname.localeCompare(b.hostname, undefined, { sensitivity: 'base' })
      break
    case 'service':
      cmp = a.service.localeCompare(b.service, undefined, { sensitivity: 'base' })
      break
    case 'status':
      cmp = Number(a.serviceUp) - Number(b.serviceUp)
      break
    case 'docker':
      cmp = dockerLabel(a).localeCompare(dockerLabel(b), undefined, { sensitivity: 'base' })
      break
    case 'compose':
      cmp = composeLabel(a).localeCompare(composeLabel(b), undefined, { sensitivity: 'base' })
      break
  }
  if (cmp === 0) {
    cmp = a.hostname.localeCompare(b.hostname, undefined, { sensitivity: 'base' })
  }
  return dir === 'asc' ? cmp : -cmp
}

function SortHeader({
  label,
  sortKey,
  activeKey,
  dir,
  onSort,
}: {
  label: string
  sortKey: SortKey
  activeKey: SortKey
  dir: SortDir
  onSort: (key: SortKey) => void
}) {
  const active = activeKey === sortKey
  return (
    <th
      className={`sortable${active ? ' sort-active' : ''}`}
      onClick={() => onSort(sortKey)}
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      {label}
      {active && (
        <span className="sort-indicator">
          <Icon name={dir === 'asc' ? 'arrowUp' : 'arrowDown'} size={12} />
        </span>
      )}
    </th>
  )
}

function Status({ up, label }: { up: boolean; label?: string }) {
  return (
    <span className={`status ${up ? 'is-up' : 'is-down'}`}>
      <span className="status-dot" />
      {label ?? (up ? 'Up' : 'Down')}
    </span>
  )
}

function RouteRow({
  route,
  onRefresh,
  onNotice,
}: {
  route: RouteStatus
  onRefresh: () => void
  onNotice: (kind: 'error' | 'success', text: string) => void
}) {
  const [busy, setBusy] = useState(false)

  if (route.isCatchAll) {
    return (
      <tr>
        <td colSpan={6} className="mono cell-muted">
          Catch-all · {route.service}
        </td>
      </tr>
    )
  }

  async function handleDns() {
    setBusy(true)
    try {
      await api.routeDns(route.hostname)
      onNotice('success', `DNS route created for ${route.hostname}`)
      onRefresh()
    } catch (e) {
      onNotice('error', e instanceof Error ? e.message : 'DNS routing failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!confirm(`Remove ${route.hostname} from config?`)) return
    setBusy(true)
    try {
      await api.deleteRoute(route.hostname)
      onNotice('success', `${route.hostname} removed from config`)
      onRefresh()
    } catch (e) {
      onNotice('error', e instanceof Error ? e.message : 'Delete failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr>
      <td className="mono">{route.hostname}</td>
      <td className="mono cell-muted">{route.service}</td>
      <td>
        <Status up={route.serviceUp} />
      </td>
      <td>
        {route.container ? (
          <span title={route.container.status}>
            <span className="mono">{route.container.name}</span>{' '}
            <span className={`status ${route.container.state === 'running' ? 'is-up' : 'is-down'}`}>
              <span className="status-dot" />
              {route.container.state}
            </span>
          </span>
        ) : route.port ? (
          <span className="status is-idle">No container on :{route.port}</span>
        ) : (
          <span className="cell-muted">—</span>
        )}
      </td>
      <td>
        {route.compose ? (
          <span className="mono cell-muted" title={route.compose.composeFile}>
            {route.compose.project}/{route.compose.name}
          </span>
        ) : (
          <span className="cell-muted">—</span>
        )}
      </td>
      <td>
        <div className="actions actions-inline">
          <button className="secondary sm" disabled={busy} onClick={handleDns}>
            Route DNS
          </button>
          <button className="danger sm" disabled={busy} onClick={handleDelete}>
            Remove
          </button>
        </div>
      </td>
    </tr>
  )
}

export default function Dashboard() {
  const [data, setData] = useState<Overview | null>(null)
  const [tunnelDetails, setTunnelDetails] = useState<TunnelDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [reloading, setReloading] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('hostname')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const loadDetails = useCallback(async () => {
    setDetailsLoading(true)
    try {
      setTunnelDetails(await api.tunnelDetails())
    } catch {
      setTunnelDetails(null)
    } finally {
      setDetailsLoading(false)
    }
  }, [])

  const load = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      try {
        setError('')
        setData(await api.overview())
        void loadDetails()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load overview')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [loadDetails],
  )

  useEffect(() => {
    load()
    const id = setInterval(() => load(true), 15000)
    return () => clearInterval(id)
  }, [load])

  async function reloadCloudflared() {
    setReloading(true)
    setNotice(null)
    try {
      const res = await api.reloadCloudflared()
      setNotice({ kind: 'success', text: res.message })
      load(true)
    } catch (e) {
      setNotice({ kind: 'error', text: e instanceof Error ? e.message : 'Reload failed' })
    } finally {
      setReloading(false)
    }
  }

  const routes = data?.routes.filter((r) => !r.isCatchAll) ?? []
  const upCount = routes.filter((r) => r.serviceUp).length
  const catchAll = data?.routes.find((r) => r.isCatchAll)

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'hostname' || key === 'service' || key === 'docker' || key === 'compose' ? 'asc' : 'desc')
  }

  const sortedRoutes = useMemo(() => {
    if (!data?.routes) return []
    return [...data.routes].sort((a, b) => compareRoutes(a, b, sortKey, sortDir))
  }, [data?.routes, sortKey, sortDir])

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Overview</h2>
          <p className="page-sub">Ingress routes, the containers behind them, and the tunnel process</p>
        </div>
        <div className="actions">
          <button disabled={reloading || loading} onClick={reloadCloudflared}>
            <Icon name="refresh" />
            {reloading ? 'Reloading' : 'Reload cloudflared'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error">
          <Icon name="alert" />
          {error}
        </div>
      )}

      {notice && (
        <div className={notice.kind}>
          <Icon name={notice.kind === 'success' ? 'check' : 'alert'} />
          {notice.text}
        </div>
      )}

      {loading && !data && <DashboardSkeleton />}

      {data && (
        <>
          <div className={`card-grid${refreshing ? ' refreshing' : ''}`}>
            <div className="card">
              <div className="stat-label">Tunnel</div>
              <div className="stat-value is-text">{data.tunnel || '—'}</div>
            </div>
            <div className="card">
              <div className="stat-label">cloudflared process</div>
              <div className="stat-value is-text">
                <Status
                  up={data.cloudflaredRunning}
                  label={data.cloudflaredRunning ? 'Running' : 'Stopped'}
                />
              </div>
            </div>
            <div className="card">
              <div className="stat-label">Routes</div>
              <div className="stat-value">{routes.length}</div>
            </div>
            <div className="card">
              <div className="stat-label">Services up</div>
              <div className="stat-value">{upCount}</div>
              <div className="stat-note">of {routes.length} routes</div>
            </div>
          </div>

          {routes.length > 0 && (
            <div className="card spine">
              <div className="card-head">
                <h3 className="section-title">Ingress</h3>
                <span className="stat-note" style={{ margin: 0 }}>
                  {upCount} up · {routes.length - upCount} down
                </span>
              </div>
              <div className="spine-rail">
                {routes.map((route) => (
                  <div
                    key={route.hostname}
                    className={`spine-node ${route.serviceUp ? 'is-up' : 'is-down'}`}
                    title={`${route.hostname} → ${route.service}`}
                  >
                    <span className="spine-dot" />
                    <span className="mono">{route.hostname}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card card-flush table-wrap">
            <table>
              <thead>
                <tr>
                  <SortHeader label="Hostname" sortKey="hostname" activeKey={sortKey} dir={sortDir} onSort={handleSort} />
                  <SortHeader label="Service" sortKey="service" activeKey={sortKey} dir={sortDir} onSort={handleSort} />
                  <SortHeader label="Status" sortKey="status" activeKey={sortKey} dir={sortDir} onSort={handleSort} />
                  <SortHeader label="Docker" sortKey="docker" activeKey={sortKey} dir={sortDir} onSort={handleSort} />
                  <SortHeader label="Compose" sortKey="compose" activeKey={sortKey} dir={sortDir} onSort={handleSort} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedRoutes.map((route, i) => (
                  <RouteRow
                    key={route.hostname || `catch-${i}`}
                    route={route}
                    onRefresh={() => load(true)}
                    onNotice={(kind, text) => setNotice({ kind, text })}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3 className="section-title">Config</h3>
            <dl className="kv">
              <dt>Config file</dt>
              <dd>{data.configPath}</dd>
              {data.credentialsFile && (
                <>
                  <dt>Credentials</dt>
                  <dd>{data.credentialsFile}</dd>
                </>
              )}
              {data.originCert && (
                <>
                  <dt>Origin cert</dt>
                  <dd>{data.originCert}</dd>
                </>
              )}
              {catchAll && (
                <>
                  <dt>Catch-all</dt>
                  <dd>{catchAll.service}</dd>
                </>
              )}
            </dl>
          </div>

          <div className="card">
            <h3 className="section-title">Tunnel info</h3>
            {detailsLoading && !tunnelDetails?.tunnelInfo && (
              <div className="skeleton skeleton-block" />
            )}
            {tunnelDetails?.tunnelInfo && <pre className="output">{tunnelDetails.tunnelInfo}</pre>}
            {!detailsLoading && !tunnelDetails?.tunnelInfo && (
              <p className="page-sub" style={{ margin: 0 }}>
                Tunnel details unavailable
              </p>
            )}
          </div>
        </>
      )}
    </>
  )
}