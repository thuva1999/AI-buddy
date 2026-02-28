import { useState, useEffect } from 'react'
import * as api from '../api'

const STEPS = { email: 1, verify: 2, password: 3, complete: 4 }

export function SignUpPage({ onBackToLogin, onSignUpSuccess }) {
  const [step, setStep] = useState(STEPS.email)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sessionToken, setSessionToken] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [bio, setBio] = useState('')
  const [interests, setInterests] = useState([])
  const [allInterests, setAllInterests] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (step === STEPS.complete) {
      api.getInterests().then(setAllInterests).catch(() => {})
    }
  }, [step])

  async function handleEmailSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.registerEmail(email.trim().toLowerCase())
      setStep(STEPS.verify)
    } catch (err) {
      setError(err.data?.detail || err.message || 'Failed to send code')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifySubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.registerVerify(email.trim().toLowerCase(), code.trim())
      setSessionToken(data.session_token)
      setStep(STEPS.password)
    } catch (err) {
      setError(err.data?.detail || err.message || 'Invalid or expired code')
    } finally {
      setLoading(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setError('')
    setLoading(true)
    try {
      await api.registerPassword(email.trim().toLowerCase(), sessionToken, password)
      setStep(STEPS.complete)
    } catch (err) {
      setError(err.data?.detail || err.message || 'Failed to set password')
    } finally {
      setLoading(false)
    }
  }

  async function handleCompleteSubmit(e) {
    e.preventDefault()
    if (!username.trim()) {
      setError('Username is required')
      return
    }
    setError('')
    setLoading(true)
    try {
      await api.registerComplete(email.trim().toLowerCase(), sessionToken, {
        username: username.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio.trim(),
        interests,
      })
      onSignUpSuccess?.()
      onBackToLogin?.()
    } catch (err) {
      const msg = err.data?.username?.[0] || err.data?.detail || err.message || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function toggleInterest(id) {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const inputClass =
    'w-full rounded-lg border border-[#ead7c5] bg-white px-3 py-2.5 text-sm text-[#2f3036] placeholder-[#8a8b92] focus:border-[#ef7f26] focus:outline-none focus:ring-1 focus:ring-[#ef7f26] sm:rounded-xl sm:px-4 sm:py-3 sm:text-base'
  const btnClass =
    'w-full rounded-lg bg-gradient-to-b from-[#ffbe63] to-[#ef7f26] px-4 py-2.5 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-70 sm:rounded-xl sm:py-3'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8eadb] px-3 py-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-md rounded-2xl border border-[#ead7c5] bg-[#fdf5ea] p-5 shadow-lg sm:rounded-3xl sm:p-6 md:p-8">
        <div className="mb-4 flex items-center justify-center gap-2 sm:mb-6">
          <span className="text-3xl sm:text-4xl">🤖</span>
          <h1 className="text-2xl font-extrabold text-[#b65d2a] sm:text-3xl">AI Buddy</h1>
        </div>
        <h2 className="mb-4 text-center text-lg font-bold text-[#673b22] sm:mb-6 sm:text-xl">
          {step === STEPS.email && 'Create your account'}
          {step === STEPS.verify && 'Verify your email'}
          {step === STEPS.password && 'Set your password'}
          {step === STEPS.complete && 'Complete your profile'}
        </h2>

        {step === STEPS.email && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className={inputClass}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className={btnClass}>
              {loading ? 'Sending...' : 'Send verification code'}
            </button>
          </form>
        )}

        {step === STEPS.verify && (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <p className="text-sm text-[#6f4429]">We sent a 6-digit code to {email}</p>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit code"
              maxLength={6}
              className={inputClass}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading || code.length !== 6} className={btnClass}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>
        )}

        {step === STEPS.password && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              required
              minLength={8}
              className={inputClass}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading || password.length < 8} className={btnClass}>
              {loading ? 'Saving...' : 'Continue'}
            </button>
          </form>
        )}

        {step === STEPS.complete && (
          <form onSubmit={handleCompleteSubmit} className="space-y-4">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username *"
              required
              className={inputClass}
            />
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First name"
              className={inputClass}
            />
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Last name"
              className={inputClass}
            />
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Bio (optional)"
              rows={2}
              className={inputClass}
            />
            {allInterests.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-[#6f4429]">Interests (optional)</p>
                <div className="flex flex-wrap gap-2">
                  {allInterests.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className={`rounded-full px-3 py-1 text-sm ${
                        interests.includes(opt.id)
                          ? 'bg-[#ef7f26] text-white'
                          : 'bg-[#ead7c5] text-[#6f4429]'
                      }`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className={btnClass}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#6f4429]">
          Already have an account?{' '}
          <button type="button" onClick={onBackToLogin} className="font-bold text-[#b65d2a] hover:underline">
            Sign in
          </button>
        </p>
      </div>
    </div>
  )
}
