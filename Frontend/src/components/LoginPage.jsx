import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage({ onShowSignUp }) {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
    } catch (err) {
      setError(err.data?.detail || err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8eadb] px-3 py-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-md rounded-2xl border border-[#ead7c5] bg-[#fdf5ea] p-5 shadow-lg sm:rounded-3xl sm:p-6 md:p-8">
        <div className="mb-4 flex items-center justify-center gap-2 sm:mb-6">
          <span className="text-3xl sm:text-4xl">🤖</span>
          <h1 className="text-2xl font-extrabold text-[#b65d2a] sm:text-3xl">AI Buddy</h1>
        </div>
        <h2 className="mb-4 text-center text-lg font-bold text-[#673b22] sm:mb-6 sm:text-xl">Sign in to continue</h2>
        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
            className="w-full rounded-lg border border-[#ead7c5] bg-white px-3 py-2.5 text-sm text-[#2f3036] placeholder-[#8a8b92] focus:border-[#ef7f26] focus:outline-none focus:ring-1 focus:ring-[#ef7f26] sm:rounded-xl sm:px-4 sm:py-3 sm:text-base"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full rounded-lg border border-[#ead7c5] bg-white px-3 py-2.5 text-sm text-[#2f3036] placeholder-[#8a8b92] focus:border-[#ef7f26] focus:outline-none focus:ring-1 focus:ring-[#ef7f26] sm:rounded-xl sm:px-4 sm:py-3 sm:text-base"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-b from-[#ffbe63] to-[#ef7f26] px-4 py-2.5 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-70 sm:rounded-xl sm:py-3"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-[#6f4429] sm:mt-6 sm:text-sm">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onShowSignUp}
            className="font-bold text-[#b65d2a] hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  )
}
