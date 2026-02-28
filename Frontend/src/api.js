const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getHeaders(token, json = true) {
  const headers = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (json) headers['Content-Type'] = 'application/json'
  return headers
}

async function handleResponse(res) {
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    const err = new Error(data?.detail || data?.message || res.statusText)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

// Auth
export async function login(username, password, token) {
  const res = await fetch(`${API_BASE}/api/auth/login/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ username, password }),
  })
  return handleResponse(res)
}

export async function logout(refresh, token) {
  const res = await fetch(`${API_BASE}/api/auth/logout/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ refresh }),
  })
  if (res.status === 204) return
  return handleResponse(res)
}

export async function getInterests(token) {
  const res = await fetch(`${API_BASE}/api/auth/interests/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function registerEmail(email) {
  const res = await fetch(`${API_BASE}/api/auth/register/email/`, {
    method: 'POST',
    headers: getHeaders(null),
    body: JSON.stringify({ email }),
  })
  return handleResponse(res)
}

export async function registerVerify(email, code) {
  const res = await fetch(`${API_BASE}/api/auth/register/verify/`, {
    method: 'POST',
    headers: getHeaders(null),
    body: JSON.stringify({ email, code }),
  })
  return handleResponse(res)
}

export async function registerPassword(email, sessionToken, password) {
  const res = await fetch(`${API_BASE}/api/auth/register/password/`, {
    method: 'POST',
    headers: getHeaders(null),
    body: JSON.stringify({ email, session_token: sessionToken, password }),
  })
  return handleResponse(res)
}

export async function registerComplete(email, sessionToken, data) {
  const res = await fetch(`${API_BASE}/api/auth/register/complete/`, {
    method: 'POST',
    headers: getHeaders(null),
    body: JSON.stringify({
      email,
      session_token: sessionToken,
      username: data.username,
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      bio: data.bio || '',
      interests: data.interests || [],
    }),
  })
  return handleResponse(res)
}

// Chats
export async function listChats(token) {
  const res = await fetch(`${API_BASE}/api/chats/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function selectChat(mode, peerId, token) {
  const body = { mode }
  if (peerId) body.peer_id = peerId
  const res = await fetch(`${API_BASE}/api/chats/select/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

export async function getChatDetail(chatId, token) {
  const res = await fetch(`${API_BASE}/api/chats/${chatId}/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function sendMessage(chatId, text, token) {
  const res = await fetch(`${API_BASE}/api/chats/${chatId}/messages/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ text }),
  })
  return handleResponse(res)
}

// Matching
export async function getMatchCandidates(token) {
  const res = await fetch(`${API_BASE}/api/matching/candidates/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function getFindMatch(token) {
  const res = await fetch(`${API_BASE}/api/matching/match/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function sendInvite(toUserId, token) {
  const res = await fetch(`${API_BASE}/api/matching/invites/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ to_user_id: toUserId }),
  })
  return handleResponse(res)
}

export async function getIncomingInvites(token) {
  const res = await fetch(`${API_BASE}/api/matching/invites/incoming/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function getOutgoingInvites(token) {
  const res = await fetch(`${API_BASE}/api/matching/invites/outgoing/`, {
    headers: getHeaders(token),
  })
  return handleResponse(res)
}

export async function acceptInvite(inviteId, token) {
  const res = await fetch(`${API_BASE}/api/matching/invites/${inviteId}/accept/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({}),
  })
  return handleResponse(res)
}

export async function rejectInvite(inviteId, token) {
  const res = await fetch(`${API_BASE}/api/matching/invites/${inviteId}/reject/`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({}),
  })
  return handleResponse(res)
}
