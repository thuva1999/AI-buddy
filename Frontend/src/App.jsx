import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './contexts/AuthContext'
import { LoginPage } from './components/LoginPage'
import { SignUpPage } from './components/SignUpPage'
import * as api from './api'

function App() {
  const { access, isLoggedIn, logout } = useAuth()
  const [activePage, setActivePage] = useState('home')
  const [selectedChat, setSelectedChat] = useState(null)
  const [chatList, setChatList] = useState([])
  const [chatDetail, setChatDetail] = useState(null)
  const [matchCandidates, setMatchCandidates] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authView, setAuthView] = useState('login')

  const fetchChats = useCallback(async () => {
    if (!access) return
    try {
      const list = await api.listChats(access)
      setChatList(list)
    } catch (err) {
      setError(err.data?.detail || err.message)
    }
  }, [access])

  const fetchMatchCandidates = useCallback(async () => {
    if (!access) return
    try {
      const list = await api.getMatchCandidates(access)
      setMatchCandidates(list)
    } catch (err) {
      setError(err.data?.detail || err.message)
    }
  }, [access])

  const fetchChatDetail = useCallback(async (chatId) => {
    if (!access) return
    try {
      const detail = await api.getChatDetail(chatId, access)
      setChatDetail(detail)
    } catch (err) {
      setError(err.data?.detail || err.message)
    }
  }, [access])

  useEffect(() => {
    if (activePage === 'chats' && !selectedChat) fetchChats()
  }, [activePage, selectedChat, fetchChats])

  useEffect(() => {
    if (activePage === 'matching') fetchMatchCandidates()
  }, [activePage, fetchMatchCandidates])

  useEffect(() => {
    if (selectedChat?.id) fetchChatDetail(selectedChat.id)
  }, [selectedChat?.id, fetchChatDetail])

  async function openChat(chat) {
    setSelectedChat(chat)
    setActivePage('chats')
  }

  async function openAIChat() {
    setLoading(true)
    setError('')
    try {
      const chat = await api.selectChat('ai', null, access)
      await openChat(chat)
    } catch (err) {
      setError(err.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  async function openDirectChat(chat) {
    setSelectedChat(chat)
    setActivePage('chats')
  }

  async function selectOrCreateChat(chat) {
    if (chat.kind === 'ai') {
      await openAIChat()
      return
    }
    if (chat.id) {
      await openDirectChat(chat)
      return
    }
    setLoading(true)
    setError('')
    try {
      const selected = await api.selectChat('person', chat.peer_id, access)
      await openDirectChat(selected)
    } catch (err) {
      setError(err.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSendMessage() {
    const text = messageInput.trim()
    if (!text || !selectedChat?.id || !access) return
    setLoading(true)
    setError('')
    try {
      await api.sendMessage(selectedChat.id, text, access)
      setMessageInput('')
      await fetchChatDetail(selectedChat.id)
    } catch (err) {
      setError(err.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleInvite(userId) {
    if (!access) return
    setLoading(true)
    setError('')
    try {
      await api.sendInvite(userId, access)
      await fetchMatchCandidates()
    } catch (err) {
      setError(err.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isLoggedIn) {
    if (authView === 'signup') {
      return <SignUpPage onBackToLogin={() => setAuthView('login')} />
    }
    return <LoginPage onShowSignUp={() => setAuthView('signup')} />
  }

  const messages = chatDetail?.messages || []
  const peerName = selectedChat?.peer_username || selectedChat?.kind === 'ai' ? 'AI' : ''
  const peerAvatar = selectedChat?.kind === 'ai' ? 'AI' : (selectedChat?.peer_username?.[0] || '?').toUpperCase()

  return (
    <div className="min-h-screen bg-[#f8eadb] px-2 py-4 sm:px-6 sm:py-6 md:px-8">
      <div className="mx-auto w-full max-w-5xl rounded-2xl border border-[#ead7c5] bg-[#fdf5ea]/95 shadow-lg shadow-[#c8a98e]/25">
        <header className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-[#f0dfce] bg-[#fff7ed] px-3 py-2 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🤖</span>
            <h1 className="text-lg font-extrabold text-[#b65d2a] sm:text-xl md:text-3xl">AI Buddy</h1>
          </div>
          <nav className="flex flex-wrap items-center justify-end gap-1 text-xs font-bold text-[#6f4429] sm:gap-3 sm:text-sm md:gap-5">
            <button
              type="button"
              onClick={() => { setActivePage('chats'); setSelectedChat(null) }}
              className={`rounded-full px-3 py-1 transition ${activePage === 'chats' ? 'bg-[#f1dfce] text-[#b65d2a]' : 'hover:text-[#b65d2a]'}`}
            >
              CHATS
            </button>
            <button
              type="button"
              onClick={() => { setActivePage('home'); setSelectedChat(null) }}
              className={`rounded-full px-3 py-1 transition ${activePage === 'home' ? 'bg-[#f1dfce] text-[#d88c2b]' : 'hover:text-[#b65d2a]'}`}
            >
              Home
            </button>
            <button type="button" className="hidden hover:text-[#b65d2a] sm:block">
              Profile
            </button>
            <button
              type="button"
              onClick={logout}
              className="hover:text-[#b65d2a]"
            >
              Logout
            </button>
          </nav>
        </header>

        {error && (
          <div className="mx-2 mt-2 rounded-lg bg-red-100 px-3 py-2 text-xs text-red-700 sm:mx-4 sm:px-4 sm:text-sm">
            <span className="break-words">{error}</span>
            <button type="button" onClick={() => setError('')} className="ml-2 shrink-0 underline">Dismiss</button>
          </div>
        )}

        {activePage === 'matching' ? (
          <main className="min-h-[50vh] space-y-4 px-3 py-4 sm:min-h-[60vh] sm:space-y-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
            <h2
              className="text-center text-xl font-semibold text-[#673b22] sm:text-2xl md:text-4xl"
              style={{ fontFamily: '"Dancing Script", cursive' }}
            >
              Invite your study buddy and exchange knowledge!
            </h2>
            <div className="mx-auto grid max-w-2xl gap-3 sm:gap-4 sm:grid-cols-2">
              {matchCandidates.length === 0 && !loading && (
                <p className="col-span-2 text-center text-[#6f4429]">No match candidates. Add interests in Profile.</p>
              )}
              {matchCandidates.map((c) => (
                <article
                  key={c.user_id}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-[#ead7c5] bg-white p-4 shadow-md sm:flex-row sm:justify-between sm:gap-4 sm:rounded-3xl sm:p-6"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f5e6d8] text-xl font-bold text-[#555761] sm:h-16 sm:w-16 sm:text-2xl">
                      {c.username?.[0] || '?'}
                    </div>
                    <div className="min-w-0 text-center sm:text-left">
                      <h3 className="truncate text-lg font-bold text-[#343434] sm:text-2xl">{c.username}</h3>
                      <p className="line-clamp-2 text-sm text-[#5a5a5a] sm:text-lg">
                        Also likes {c.interests?.slice(0, 2).join(', ') || 'similar topics'}!
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleInvite(c.user_id)}
                    className="w-full shrink-0 rounded-xl border border-[#f39b45] bg-gradient-to-b from-[#ffbe63] to-[#ef7f26] px-4 py-2.5 text-base font-bold text-white shadow transition hover:scale-105 disabled:opacity-70 sm:w-auto sm:px-6 sm:py-2.5 sm:text-lg"
                  >
                    Invite
                  </button>
                </article>
              ))}
            </div>
          </main>
        ) : activePage === 'home' ? (
          <main className="space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
            <section className="rounded-2xl bg-gradient-to-b from-[#fff1de] to-[#fbe6cf] px-4 py-6 text-center shadow-inner sm:rounded-3xl sm:px-6 sm:py-8">
              <h2 className="text-2xl font-black text-[#673b22] sm:text-4xl md:text-5xl">Find your study buddy!</h2>
              <button
                type="button"
                disabled={loading}
                onClick={() => selectOrCreateChat({ kind: 'ai' })}
                className="mt-4 rounded-full border border-[#f39b45] bg-gradient-to-b from-[#ffbe63] to-[#ef7f26] px-6 py-2.5 text-lg font-bold text-white shadow-md transition hover:scale-[1.02] disabled:opacity-70 sm:mt-5 sm:px-10 sm:py-3 sm:text-2xl"
              >
                Start CHAT
              </button>
            </section>
            <section className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <article className="rounded-2xl border border-[#ead7c5] bg-[#fff2e2] p-4 shadow-sm sm:rounded-3xl">
                <h3 className="text-center text-2xl font-black text-[#66361d] sm:text-4xl">Find a match</h3>
                <p className="mt-1 text-center text-base font-semibold text-[#6f4429] sm:text-lg">Matched with users</p>
                <p className="text-center text-base font-semibold text-[#6f4429] sm:text-lg">Exchange knowledge</p>
                <div className="mt-3 rounded-xl bg-gradient-to-r from-[#ffca90] to-[#ffa45d] p-4 text-center sm:mt-4 sm:rounded-2xl sm:p-6">
                  <span className="text-5xl sm:text-7xl">👩‍💻👨‍💻</span>
                </div>
                <p className="mt-3 text-center text-base font-bold text-[#6f4429] sm:mt-4 sm:text-xl">Matched with users</p>
                <p className="text-center text-base font-bold text-[#6f4429] sm:text-xl">Exchange knowledge</p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setActivePage('matching')}
                  className="mt-3 w-full rounded-xl border border-[#f39b45] bg-gradient-to-b from-[#ffbe63] to-[#ef7f26] px-4 py-2.5 text-base font-bold text-white shadow-md transition hover:scale-[1.02] disabled:opacity-70 sm:mt-4 sm:rounded-2xl sm:px-6 sm:py-3 sm:text-xl"
                >
                  Find matching
                </button>
              </article>
              <article className="rounded-2xl border border-[#ead7c5] bg-[#ecf3dc] p-4 shadow-sm sm:rounded-3xl">
                <h3 className="text-center text-2xl font-black text-[#66361d] sm:text-4xl">Instructions</h3>
                <p className="mt-1 text-center text-lg font-semibold text-[#6f4429] sm:text-2xl">Read and Learn</p>
                <div className="mt-3 rounded-xl bg-gradient-to-r from-[#f8e3b8] to-[#f4d79e] p-4 text-center sm:mt-4 sm:rounded-2xl sm:p-6">
                  <span className="text-5xl sm:text-7xl">📚💡</span>
                </div>
                <p className="mt-3 text-center text-lg font-bold text-[#6f4429] sm:mt-4 sm:text-2xl">Read and Learn</p>
              </article>
            </section>
          </main>
        ) : selectedChat ? (
          <main className="flex min-h-[60vh] flex-col bg-gradient-to-b from-[#f5f0e8] to-[#ebe4d9] px-0 sm:min-h-[70vh] sm:px-4 sm:py-4 md:px-5 md:py-6">
            <section className="mx-auto flex h-[calc(100vh-10rem)] min-h-[350px] w-full max-w-2xl flex-col overflow-hidden rounded-none bg-white shadow-xl sm:h-[70vh] sm:min-h-[400px] sm:rounded-3xl sm:border sm:border-[#e8dfd4]">
              <div className="flex items-center gap-2 border-b border-[#ebe4d9] bg-gradient-to-r from-[#fff9f5] to-[#fff5ed] px-3 py-3 sm:gap-3 sm:rounded-t-3xl sm:px-4 sm:py-4">
                <button
                  type="button"
                  onClick={() => setSelectedChat(null)}
                  className="rounded-full p-2 text-[#6f4429] transition hover:bg-[#f5ebe0] active:scale-95"
                  aria-label="Back to chats"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffbe63] to-[#ef7f26] text-base font-bold text-white shadow-md sm:h-12 sm:w-12 sm:text-lg">
                  {peerAvatar}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="truncate text-base font-bold text-[#4a3728] sm:text-xl">
                    {selectedChat.peer_username || 'AI Solo CHAT'}
                  </h2>
                  <p className="hidden text-sm text-[#8a7b6d] sm:block">
                    {selectedChat?.kind === 'ai' ? 'AI Study Buddy • Online' : 'Direct chat'}
                  </p>
                </div>
              </div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(180deg,#fdfbf9_0%,#f8f4ef_100%)] p-3 sm:space-y-4 sm:p-4">
                {messages.length === 0 && selectedChat?.kind === 'ai' && (
                  <div className="flex justify-start">
                    <div className="flex max-w-[90%] gap-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffbe63] to-[#ef7f26] text-sm font-bold text-white">
                        AI
                      </div>
                      <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[#4a3728] shadow-md ring-1 ring-[#ebe4d9] sm:px-5 sm:py-4">
                        <p className="text-sm leading-relaxed sm:text-base">
                          Hi! I&apos;m your AI study buddy. 👋
                        </p>
                        <p className="mt-1.5 text-xs text-[#8a7b6d] sm:mt-2 sm:text-sm">
                          Say <strong className="text-[#b65d2a]">hi</strong> or use <strong className="text-[#b65d2a]">#topic</strong> to pick a topic, <strong className="text-[#b65d2a]">#task</strong> for a practice task, <strong className="text-[#b65d2a]">#hint</strong> for help.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {messages.map((msg) => {
                  const isMe = msg.sender_type === 'user'
                  const time = msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
                  return (
                    <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                      {!isMe && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffbe63]/80 to-[#ef7f26]/80 text-xs font-bold text-white">
                          AI
                        </div>
                      )}
                      <div
                        className={`group max-w-[90%] rounded-2xl px-3 py-2.5 shadow-sm sm:max-w-[85%] sm:px-4 sm:py-3 ${
                          isMe
                            ? 'rounded-br-md bg-gradient-to-br from-[#ef7f26] to-[#d96e1f] text-white'
                            : 'rounded-bl-md bg-white text-[#4a3728] ring-1 ring-[#ebe4d9]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed sm:text-base">{msg.content}</p>
                        {time && (
                          <p className={`mt-1.5 text-xs ${isMe ? 'text-white/85' : 'text-[#8a7b6d]'}`}>{time}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="shrink-0 border-t border-[#ebe4d9] bg-white p-2 sm:rounded-b-3xl sm:p-3">
                <div className="flex gap-1.5 rounded-xl bg-[#f8f4ef] p-1.5 ring-1 ring-[#ebe4d9] sm:gap-2 sm:rounded-2xl sm:p-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                    placeholder={selectedChat?.kind === 'ai' ? 'Message or try #topic, #task...' : 'Type a message...'}
                    disabled={loading}
                    className="flex-1 rounded-lg border-0 bg-white px-3 py-2.5 text-sm text-[#4a3728] placeholder-[#a89888] focus:outline-none focus:ring-2 focus:ring-[#ef7f26]/50 disabled:opacity-70 sm:rounded-xl sm:px-4 sm:py-3 sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={loading || !messageInput.trim()}
                    className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-br from-[#ffbe63] to-[#ef7f26] px-4 py-2.5 font-bold text-white shadow-md transition hover:shadow-lg hover:brightness-105 disabled:opacity-60 sm:gap-2 sm:rounded-xl sm:px-5 sm:py-3"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </div>
            </section>
          </main>
        ) : (
          <main className="flex min-h-[60vh] flex-col bg-[#ececef] px-0 py-0 sm:min-h-[70vh] sm:px-4 sm:py-4 md:px-5 md:py-6">
            <section className="mx-auto flex h-[calc(100vh-10rem)] min-h-[350px] w-full max-w-2xl flex-col overflow-hidden rounded-none sm:h-[70vh] sm:min-h-[400px] sm:rounded-3xl sm:border sm:border-[#d7d8dd] sm:bg-[#f4f4f8] sm:shadow-sm">
              <div className="flex shrink-0 items-center justify-between border-b border-[#d8d9df] bg-[#f7f7fa] px-3 py-2.5 sm:rounded-t-3xl sm:px-4 sm:py-3">
                <span className="text-sm text-[#5f6067] sm:text-lg">Edit</span>
                <h2 className="text-lg font-semibold tracking-wide text-[#34353a] sm:text-2xl">CHATS</h2>
                <span className="rounded-full bg-[#ebecf1] px-2 py-0.5 text-xs font-semibold text-[#44464d] sm:px-3 sm:py-1 sm:text-sm">
                  add buddy +
                </span>
              </div>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-[#ececef] p-2 sm:rounded-b-3xl sm:p-3">
                <article
                  role="button"
                  tabIndex={0}
                  onClick={() => selectOrCreateChat({ kind: 'ai' })}
                  onKeyDown={(e) => e.key === 'Enter' && selectOrCreateChat({ kind: 'ai' })}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#dedee4] bg-[#f8f8fb] px-3 py-2.5 transition hover:bg-[#eff0f5] active:scale-[0.99] sm:gap-3 sm:rounded-2xl sm:py-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dbdce3] text-sm font-bold text-[#555761] sm:h-11 sm:w-11 sm:text-lg">
                    AI
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-[#2f3036] sm:text-2xl">AI Solo CHAT</h3>
                    <p className="truncate text-sm text-[#4d4f59] sm:text-xl">Chat with AI study buddy</p>
                  </div>
                </article>
                {chatList.filter((c) => c.kind !== 'ai').map((chat) => {
                  const name = chat.kind === 'ai' ? 'AI Solo CHAT' : chat.peer_username
                  const avatar = chat.kind === 'ai' ? 'AI' : (chat.peer_username?.[0] || '?').toUpperCase()
                  const lastMsg = chat.current_topic || chat.current_task || ''
                  return (
                    <article
                      key={chat.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => selectOrCreateChat(chat)}
                      onKeyDown={(e) => e.key === 'Enter' && selectOrCreateChat(chat)}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#dedee4] bg-[#f8f8fb] px-3 py-2.5 transition hover:bg-[#eff0f5] active:scale-[0.99] sm:gap-3 sm:rounded-2xl sm:py-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dbdce3] text-sm font-bold text-[#555761] sm:h-11 sm:w-11 sm:text-lg">
                        {avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold text-[#2f3036] sm:text-2xl">{name}</h3>
                        <p className="truncate text-sm text-[#4d4f59] sm:text-xl">{lastMsg || 'Start chatting'}</p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          </main>
        )}
      </div>
    </div>
  )
}

export default App
