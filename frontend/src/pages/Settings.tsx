import { FormEvent, useEffect, useState } from 'react'
import { api, type Settings } from '../api'
import { Icon } from '../components/Icons'

export default function Settings() {
  const [configPath, setConfigPath] = useState('/etc/cloudflared/config.yml')
  const [homeUsers, setHomeUsers] = useState('msquad')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.getSettings().then((s: Settings) => {
      setConfigPath(s.cloudflaredConfigPath)
      setHomeUsers(s.homeUsers.join(', '))
    }).catch(() => {})
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const users = homeUsers.split(',').map((u) => u.trim()).filter(Boolean)
      await api.updateSettings({ cloudflaredConfigPath: configPath, homeUsers: users })
      setMessage('Settings saved')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p className="page-sub">Where the tunnel config lives, and which home directories the panel scans</p>
        </div>
      </div>

      {error && (
        <div className="error">
          <Icon name="alert" />
          {error}
        </div>
      )}
      {message && (
        <div className="success">
          <Icon name="check" />
          {message}
        </div>
      )}

      <form className="card" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="configPath">Cloudflared config path</label>
          <input
            id="configPath"
            value={configPath}
            onChange={(e) => setConfigPath(e.target.value)}
            required
          />
          <p className="hint">The ingress file the panel reads and writes</p>
        </div>

        <div className="field">
          <label htmlFor="homeUsers">Home users</label>
          <input
            id="homeUsers"
            value={homeUsers}
            onChange={(e) => setHomeUsers(e.target.value)}
            placeholder="msquad, alice"
          />
          <p className="hint">
            Comma-separated usernames. Compose files are scanned under{' '}
            <span className="mono">/home/{'{user}'}</span>
          </p>
        </div>

        <button type="submit" disabled={busy}>
          {busy ? 'Saving' : 'Save settings'}
        </button>
      </form>
    </>
  )
}