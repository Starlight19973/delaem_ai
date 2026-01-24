import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Send, ArrowLeft, MoreVertical, Phone, Video, Smile, Paperclip } from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

interface Contact {
  id: number
  name: string
  company: string
  lastMessage: string
  time: string
  unread: number
  avatar: string
  online: boolean
}

interface Message {
  id: number
  senderId: number
  content: string
  time: string
  isOwn: boolean
}

const mockContacts: Contact[] = [
  {
    id: 1,
    name: 'Анна Смирнова',
    company: 'Яндекс',
    lastMessage: 'Добрый день! Рассмотрели ваше резюме...',
    time: '10:30',
    unread: 2,
    avatar: 'А',
    online: true,
  },
  {
    id: 2,
    name: 'Дмитрий Козлов',
    company: 'VK',
    lastMessage: 'Когда вам удобно созвониться?',
    time: 'Вчера',
    unread: 0,
    avatar: 'Д',
    online: false,
  },
  {
    id: 3,
    name: 'Елена Петрова',
    company: 'Тинькофф',
    lastMessage: 'Спасибо за интерес к нашей вакансии!',
    time: 'Пн',
    unread: 0,
    avatar: 'Е',
    online: true,
  },
]

const mockMessages: Message[] = [
  { id: 1, senderId: 1, content: 'Добрый день! Меня зовут Анна, я HR-менеджер в Яндексе.', time: '10:15', isOwn: false },
  { id: 2, senderId: 0, content: 'Здравствуйте, Анна! Рад знакомству.', time: '10:18', isOwn: true },
  { id: 3, senderId: 1, content: 'Рассмотрели ваше резюме и хотели бы пригласить вас на собеседование. Вам удобно на этой неделе?', time: '10:25', isOwn: false },
  { id: 4, senderId: 0, content: 'Да, конечно! Я свободен в среду и четверг после 14:00.', time: '10:28', isOwn: true },
  { id: 5, senderId: 1, content: 'Отлично! Давайте запланируем на среду в 15:00. Пришлю ссылку на созвон.', time: '10:30', isOwn: false },
]

export default function MessagesPage() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [message, setMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredContacts = mockContacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSend = () => {
    if (!message.trim()) return
    // In real app, send message via API
    setMessage('')
  }

  return (
    <div className="h-[calc(100vh-64px)] flex bg-dark-900">
      {/* Contacts List */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`w-full md:w-96 border-r border-dark-700 flex flex-col bg-dark-800/50 ${
          selectedContact ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-dark-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" size={20} />
            <Input
              placeholder="Поиск диалогов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-dark-700 border-dark-600"
            />
          </div>
        </div>

        {/* Contacts */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filteredContacts.map((contact, index) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedContact(contact)}
                className={`p-4 flex items-center gap-4 cursor-pointer transition-all border-b border-dark-700/50 ${
                  selectedContact?.id === contact.id
                    ? 'bg-accent-500/10 border-l-2 border-l-accent-500'
                    : 'hover:bg-dark-700/50'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-500 to-amber-500 flex items-center justify-center text-white font-semibold text-lg">
                    {contact.avatar}
                  </div>
                  {contact.online && (
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-success-500 rounded-full border-2 border-dark-800" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-white truncate">{contact.name}</h3>
                    <span className="text-xs text-dark-400">{contact.time}</span>
                  </div>
                  <p className="text-sm text-accent-400 truncate">{contact.company}</p>
                  <p className="text-sm text-dark-300 truncate">{contact.lastMessage}</p>
                </div>

                {/* Unread Badge */}
                {contact.unread > 0 && (
                  <div className="w-6 h-6 bg-accent-500 rounded-full flex items-center justify-center text-white text-xs font-medium shadow-glow-sm">
                    {contact.unread}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredContacts.length === 0 && (
            <div className="p-8 text-center text-dark-400">
              <p>Диалоги не найдены</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Chat Area */}
      <div
        className={`flex-1 flex flex-col bg-dark-900 ${
          selectedContact ? 'flex' : 'hidden md:flex'
        }`}
      >
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-dark-700 flex items-center justify-between bg-dark-800/50">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedContact(null)}
                  className="md:hidden p-2 hover:bg-dark-700 rounded-xl text-dark-300"
                >
                  <ArrowLeft size={20} />
                </button>
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-amber-500 flex items-center justify-center text-white font-semibold">
                    {selectedContact.avatar}
                  </div>
                  {selectedContact.online && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success-500 rounded-full border-2 border-dark-800" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-white">{selectedContact.name}</h3>
                  <p className="text-sm text-dark-400">{selectedContact.company}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-300 transition-colors">
                  <Phone size={20} />
                </button>
                <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-300 transition-colors">
                  <Video size={20} />
                </button>
                <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-300 transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {mockMessages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] px-4 py-3 ${
                      msg.isOwn
                        ? 'bg-gradient-to-r from-accent-500 to-amber-500 text-white rounded-2xl rounded-br-md shadow-glow-sm'
                        : 'bg-dark-700 text-white rounded-2xl rounded-bl-md border border-dark-600'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.isOwn ? 'text-white/60' : 'text-dark-400'
                      }`}
                    >
                      {msg.time}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-dark-700 bg-dark-800/50">
              <div className="flex items-center gap-3">
                <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 transition-colors">
                  <Paperclip size={20} />
                </button>
                <Input
                  placeholder="Введите сообщение..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 bg-dark-700 border-dark-600"
                />
                <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 transition-colors">
                  <Smile size={20} />
                </button>
                <Button onClick={handleSend} disabled={!message.trim()} className="px-4">
                  <Send size={18} />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-dark-400">
              <div className="w-20 h-20 bg-dark-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-dark-700">
                <Send size={32} className="text-dark-500" />
              </div>
              <p className="text-lg font-medium text-dark-300">Выберите диалог</p>
              <p className="text-sm">Чтобы начать общение</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
