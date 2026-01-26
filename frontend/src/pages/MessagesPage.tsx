import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Send, ArrowLeft, MoreVertical, Phone, Video, Smile, Paperclip, Loader2, MessageCircle } from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { messagesApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { ConversationListItem, ConversationDetail, Message, WebSocketMessage } from '../types'

export default function MessagesPage() {
  const { tokens, user } = useAuthStore()
  const [conversations, setConversations] = useState<ConversationListItem[]>([])
  const [selectedConversation, setSelectedConversation] = useState<ConversationDetail | null>(null)
  const [message, setMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Загрузка списка диалогов
  const loadConversations = useCallback(async () => {
    try {
      const response = await messagesApi.getConversations()
      setConversations(response.data)
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки диалогов')
    } finally {
      setLoading(false)
    }
  }, [])

  // Загрузка конкретного диалога
  const loadConversation = async (conversationId: number) => {
    setLoadingMessages(true)
    try {
      const response = await messagesApi.getConversation(conversationId)
      setSelectedConversation(response.data)
      // Отметить как прочитанные
      await messagesApi.markAsRead(conversationId)
      // Обновить счетчик непрочитанных в списке
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId ? { ...c, unread_count: 0 } : c
        )
      )
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки сообщений')
    } finally {
      setLoadingMessages(false)
    }
  }

  // WebSocket подключение
  useEffect(() => {
    if (!tokens?.access_token) return

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/api/v1/messages/ws/${tokens.access_token}`
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log('WebSocket connected')
    }

    ws.onmessage = (event) => {
      const data: WebSocketMessage = JSON.parse(event.data)

      if (data.type === 'new_message' && data.message) {
        const newMessage = data.message

        // Обновить текущий открытый диалог
        setSelectedConversation(prev => {
          if (prev && prev.id === newMessage.conversation_id) {
            return {
              ...prev,
              messages: [...prev.messages, newMessage]
            }
          }
          return prev
        })

        // Обновить список диалогов
        setConversations(prev =>
          prev.map(c => {
            if (c.id === newMessage.conversation_id) {
              return {
                ...c,
                last_message: newMessage,
                unread_count: selectedConversation?.id === c.id ? 0 : c.unread_count + 1,
                updated_at: newMessage.created_at
              }
            }
            return c
          })
        )
      }
    }

    ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    ws.onclose = () => {
      console.log('WebSocket disconnected')
    }

    wsRef.current = ws

    return () => {
      ws.close()
    }
  }, [tokens?.access_token, selectedConversation?.id])

  // Загрузка диалогов при монтировании
  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // Прокрутка к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selectedConversation?.messages])

  // Отправка сообщения
  const handleSend = async () => {
    if (!message.trim() || !selectedConversation || sending) return

    const content = message.trim()
    setMessage('')
    setSending(true)

    // Отправляем через WebSocket если подключен
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'message',
        conversation_id: selectedConversation.id,
        content
      }))
      setSending(false)
    } else {
      // Fallback на REST API
      try {
        const response = await messagesApi.sendMessage(selectedConversation.id, content)
        const newMessage = response.data

        setSelectedConversation(prev => {
          if (!prev) return prev
          return {
            ...prev,
            messages: [...prev.messages, newMessage]
          }
        })

        setConversations(prev =>
          prev.map(c => {
            if (c.id === selectedConversation.id) {
              return {
                ...c,
                last_message: newMessage,
                updated_at: newMessage.created_at
              }
            }
            return c
          })
        )
      } catch (err: any) {
        setError(err.message || 'Ошибка отправки сообщения')
        setMessage(content) // Вернуть сообщение в поле ввода
      } finally {
        setSending(false)
      }
    }
  }

  // Фильтрация диалогов по поиску
  const filteredConversations = conversations.filter((conv) =>
    `${conv.participant.first_name} ${conv.participant.last_name}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase()) ||
    (conv.participant.company_name?.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Форматирование времени
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    } else if (diffDays === 1) {
      return 'Вчера'
    } else if (diffDays < 7) {
      return date.toLocaleDateString('ru-RU', { weekday: 'short' })
    } else {
      return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
    }
  }

  // Получение инициалов
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  if (loading) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-surface-50">
        <Loader2 className="animate-spin text-accent-500" size={40} />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-64px)] flex bg-surface-50">
      {/* Contacts List */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`w-full md:w-96 border-r border-surface-200 flex flex-col bg-white ${
          selectedConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-surface-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" size={20} />
            <Input
              placeholder="Поиск диалогов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-surface-200"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="px-4 py-2 bg-danger-50 text-danger-600 text-sm">
            {error}
          </div>
        )}

        {/* Contacts */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filteredConversations.map((conv, index) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => loadConversation(conv.id)}
                className={`p-4 flex items-center gap-4 cursor-pointer transition-all border-b border-surface-100 ${
                  selectedConversation?.id === conv.id
                    ? 'bg-accent-50 border-l-2 border-l-accent-500'
                    : 'hover:bg-surface-50'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  {conv.participant.avatar_url ? (
                    <img
                      src={conv.participant.avatar_url}
                      alt={conv.participant.first_name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-500 to-amber-500 flex items-center justify-center text-surface-900 font-semibold text-lg">
                      {getInitials(conv.participant.first_name, conv.participant.last_name)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-surface-900 truncate">
                      {conv.participant.first_name} {conv.participant.last_name}
                    </h3>
                    {conv.last_message && (
                      <span className="text-xs text-surface-500">
                        {formatTime(conv.last_message.created_at)}
                      </span>
                    )}
                  </div>
                  {conv.participant.company_name && (
                    <p className="text-sm text-accent-600 truncate">{conv.participant.company_name}</p>
                  )}
                  {conv.last_message && (
                    <p className="text-sm text-surface-600 truncate">{conv.last_message.content}</p>
                  )}
                </div>

                {/* Unread Badge */}
                {conv.unread_count > 0 && (
                  <div className="w-6 h-6 bg-accent-500 rounded-full flex items-center justify-center text-white text-xs font-medium shadow-soft">
                    {conv.unread_count}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredConversations.length === 0 && !loading && (
            <div className="p-8 text-center text-surface-500">
              <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium text-surface-600">Нет диалогов</p>
              <p className="text-sm">Диалоги появятся после взаимного мэтча</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Chat Area */}
      <div
        className={`flex-1 flex flex-col bg-surface-50 ${
          selectedConversation ? 'flex' : 'hidden md:flex'
        }`}
      >
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-surface-200 flex items-center justify-between bg-white">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 hover:bg-white rounded-xl text-surface-600"
                >
                  <ArrowLeft size={20} />
                </button>
                <div className="relative">
                  {selectedConversation.participant.avatar_url ? (
                    <img
                      src={selectedConversation.participant.avatar_url}
                      alt={selectedConversation.participant.first_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-amber-500 flex items-center justify-center text-surface-900 font-semibold">
                      {getInitials(
                        selectedConversation.participant.first_name,
                        selectedConversation.participant.last_name
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-surface-900">
                    {selectedConversation.participant.first_name} {selectedConversation.participant.last_name}
                  </h3>
                  {selectedConversation.participant.company_name && (
                    <p className="text-sm text-surface-500">{selectedConversation.participant.company_name}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-white rounded-xl text-surface-600 transition-colors">
                  <Phone size={20} />
                </button>
                <button className="p-2 hover:bg-white rounded-xl text-surface-600 transition-colors">
                  <Video size={20} />
                </button>
                <button className="p-2 hover:bg-white rounded-xl text-surface-600 transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="animate-spin text-accent-500" size={32} />
                </div>
              ) : (
                <>
                  {selectedConversation.messages.map((msg, index) => {
                    const isOwn = msg.sender_id === user?.id
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] px-4 py-3 ${
                            isOwn
                              ? 'bg-accent-500 text-white rounded-2xl rounded-br-md shadow-button'
                              : 'bg-white text-surface-900 rounded-2xl rounded-bl-md border border-surface-200'
                          }`}
                        >
                          <p className="leading-relaxed">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isOwn ? 'text-white/60' : 'text-surface-400'
                            }`}
                          >
                            {formatTime(msg.created_at)}
                          </p>
                        </div>
                      </motion.div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-surface-200 bg-white">
              <div className="flex items-center gap-3">
                <button className="p-2 hover:bg-white rounded-xl text-surface-500 transition-colors">
                  <Paperclip size={20} />
                </button>
                <Input
                  placeholder="Введите сообщение..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  className="flex-1 bg-white border-surface-200"
                />
                <button className="p-2 hover:bg-white rounded-xl text-surface-500 transition-colors">
                  <Smile size={20} />
                </button>
                <Button
                  onClick={handleSend}
                  disabled={!message.trim() || sending}
                  className="px-4"
                >
                  {sending ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Send size={18} />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-surface-500">
              <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 border border-surface-200">
                <Send size={32} className="text-surface-400" />
              </div>
              <p className="text-lg font-medium text-surface-600">Выберите диалог</p>
              <p className="text-sm">Чтобы начать общение</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
