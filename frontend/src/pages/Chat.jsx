import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Send, Loader2, Bot, User } from 'lucide-react'

const API_BASE = '/api'

export default function Chat({ userInput, onBack }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hey! 👋 I'm your AI Financial Mentor. I've analyzed your financial profile and I'm here to help.\n\nYou can ask me anything about:\n• SIP & mutual fund recommendations\n• Tax saving strategies\n• Insurance advice\n• Goal-based planning\n• Emergency fund building\n• Any Indian finance topic\n\nWhat would you like to know?`,
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEnd = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return
    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          financial_context: userInput,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      })
      if (!response.ok) throw new Error('Failed to get response')
      const data = await response.json()
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I\'m having trouble connecting right now. Please make sure the backend server is running and try again.' },
      ])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const quickQuestions = [
    'How should I start investing?',
    'Best tax saving options for me?',
    'Should I choose old or new tax regime?',
    'How much term insurance do I need?',
    'Best SIP funds for beginners?',
  ]

  async function sendQuickQuestion(question) {
    setIsLoading(true)
    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, financial_context: userInput, history: [] }),
      })
      if (!response.ok) throw new Error('Failed')
      const data = await response.json()
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I couldn\'t connect. Please ensure the backend is running.' },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.4 }}
      className="screen-height flex flex-col relative"
    >
      {/* Header */}
      <header className="relative z-20 flex items-center gap-4 py-4 page-container page-container-tight"
        style={{
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-glass)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <button onClick={onBack} className="p-2 rounded-lg cursor-pointer transition-colors"
          style={{ color: 'var(--color-text-muted)' }}>
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--color-text)' }}>
            <Bot size={18} style={{ color: 'var(--color-surface)' }} />
          </div>
          <div>
            <span className="text-base font-bold" style={{ color: 'var(--color-text)' }}>AI Financial Mentor</span>
            <p className="text-xs" style={{ color: '#22c55e' }}>● Online</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 max-w-3xl mx-auto w-full relative z-10">
        <div className="flex flex-col gap-4">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1"
                    style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text-muted)' }}>
                    <Bot size={16} />
                  </div>
                )}
                <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1"
                    style={{ background: 'var(--color-text)', color: 'var(--color-surface)' }}>
                    <User size={16} />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text-muted)' }}>
                <Bot size={16} />
              </div>
              <div className="chat-bubble-ai flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" style={{ color: 'var(--color-text-muted)' }} />
                <span className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Thinking...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEnd} />
        </div>

        {/* Quick questions */}
        {messages.length <= 1 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }} className="mt-6"
          >
            <p className="text-xs mb-3" style={{ color: 'var(--color-text-dim)' }}>Quick questions:</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((q, i) => (
                <button key={i}
                  onClick={() => {
                    setMessages((prev) => [...prev, { role: 'user', content: q }])
                    sendQuickQuestion(q)
                  }}
                  className="text-xs px-3 py-2 rounded-full transition-all cursor-pointer"
                  style={{
                    background: 'var(--color-surface-lighter)',
                    color: 'var(--color-text-dim)',
                    border: '1px solid var(--color-border)',
                  }}
                >{q}</button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="relative z-20 py-4 page-container page-container-tight"
        style={{
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-glass)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="max-w-3xl mx-auto flex items-end gap-3 min-w-0">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about SIP, tax saving, insurance, investments..."
              rows={1}
              className="input-field resize-none pr-4 py-3.5 min-h-[48px] max-h-[120px]"
              style={{ height: 'auto' }}
              onInput={(e) => {
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
              }}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer"
            style={{
              background: input.trim() && !isLoading ? 'var(--color-text)' : 'var(--color-surface-lighter)',
              color: input.trim() && !isLoading ? 'var(--color-surface)' : 'var(--color-text-dim)',
            }}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
