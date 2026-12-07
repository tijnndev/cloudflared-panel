import { FormEvent, useState } from 'react'
import { useAuth } from '../auth'
import { Icon } from '../components/Icons'

export default function Login() {
  const { login } = useAuth()
  const [apiKey, setApiKey] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!apiKey.trim()) {
      setError('Enter your API key')
      return
    }
    setBusy(true)
    setError('')
    try {
      await login(apiKey)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="login-brand">
          <span className="brand-mark">
            <Icon name="tunnel" size={20} />
          </span>
          <h1>Cloudflared Panel</h1>
        </div>
        <p className="login-subtitle">Sign in to manage tunnel routes</p>
        {error && (
          <div className="error">
            <Icon name="alert" />
            {error}
          </div>
        )}
        <div className="field">
          <label htmlFor="apiKey">API key</label>
          <input
            id="apiKey"
            type="password"
            autoComplete="off"
            placeholder="From the server .env"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            autoFocus
          />
        </div>
        <button type="submit" disabled={busy}>
          {busy ? 'Signing in' : 'Sign in'}
        </button>
        <p className="login-foot">The key is stored in this browser only</p>
      </form>
    </div>
  )
}