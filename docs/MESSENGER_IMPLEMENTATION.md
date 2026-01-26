# Реализация мессенджера - Техническая документация

## Текущее состояние

### Backend (реализовано)
- **WebSocket endpoint** `/api/v1/messages/ws/{token}` - real-time сообщения
- **REST API:**
  - `GET /conversations` - список диалогов пользователя
  - `GET /conversations/{id}` - сообщения конкретного диалога
  - `POST /conversations/{id}` - отправить сообщение (REST fallback)
  - `PUT /read/{conversation_id}` - отметить сообщения как прочитанные

### Frontend (требует доработки)
- **UI готов** - красивый интерфейс чата в `MessagesPage.tsx`
- **API методы готовы** - в `api.ts` есть `messagesApi`
- **Проблема** - используются mock данные вместо реального API

## Архитектура мессенджера

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌──────────────────┐     ┌──────────────────────────────┐  │
│  │   MessagesPage   │────▶│       WebSocket Client       │  │
│  │   (React + UI)   │     │   (real-time сообщения)      │  │
│  └──────────────────┘     └──────────────────────────────┘  │
│            │                           │                     │
│            │ REST API (fallback)       │ WebSocket           │
└────────────┼───────────────────────────┼─────────────────────┘
             │                           │
             ▼                           ▼
┌────────────────────────────────────────────────────────────┐
│                         Backend                             │
│  ┌──────────────────┐     ┌──────────────────────────────┐  │
│  │   REST Endpoints │     │    WebSocket Handler         │  │
│  │   /messages/*    │     │    ConnectionManager         │  │
│  └────────┬─────────┘     └────────────┬─────────────────┘  │
│           │                            │                    │
│           └────────────┬───────────────┘                    │
│                        ▼                                    │
│           ┌────────────────────────┐                        │
│           │      PostgreSQL        │                        │
│           │  Conversation, Message │                        │
│           └────────────────────────┘                        │
└────────────────────────────────────────────────────────────┘
```

## Модели данных

### Conversation (Диалог)
```python
class Conversation:
    id: int
    match_id: int          # Связь с мэтчем (разрешает общение)
    created_at: datetime
    updated_at: datetime

    # Relations
    match: Match           # Содержит sender_id и receiver_id
    messages: List[Message]
```

### Message (Сообщение)
```python
class Message:
    id: int
    conversation_id: int
    sender_id: int
    content: str
    is_read: bool = False
    created_at: datetime
```

## План доработки

### 1. Backend - расширить схемы
Нужно добавить информацию о собеседнике в ответ API.

**Новая схема ConversationWithParticipant:**
```python
class ParticipantInfo(BaseModel):
    id: int
    first_name: str
    last_name: str
    avatar_url: Optional[str]
    company_name: Optional[str]  # для работодателей

class ConversationListResponse(BaseModel):
    id: int
    match_id: int
    participant: ParticipantInfo
    last_message: Optional[MessageResponse]
    unread_count: int
    updated_at: datetime
```

### 2. Frontend - подключение к API

**Шаги:**
1. Заменить mock данные на вызовы API
2. Добавить WebSocket клиент для real-time
3. Загружать список диалогов при входе на страницу
4. Загружать сообщения при выборе диалога
5. Отправлять сообщения через WebSocket (или REST fallback)

### 3. WebSocket протокол

**Подключение:**
```javascript
const ws = new WebSocket(`ws://localhost:8000/api/v1/messages/ws/${accessToken}`)
```

**Отправка сообщения:**
```json
{
  "type": "message",
  "conversation_id": 1,
  "content": "Привет!"
}
```

**Получение сообщения:**
```json
{
  "type": "new_message",
  "message": {
    "id": 123,
    "conversation_id": 1,
    "sender_id": 5,
    "content": "Привет!",
    "is_read": false,
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

## Файлы для изменения

### Backend
1. `backend/app/schemas/message.py` - расширить схемы
2. `backend/app/api/v1/endpoints/messages.py` - добавить participant info

### Frontend
1. `frontend/src/pages/MessagesPage.tsx` - подключить к API
2. `frontend/src/services/api.ts` - уже готово
3. `frontend/src/hooks/useWebSocket.ts` - создать хук для WebSocket

## Тестирование

### Ручное тестирование
1. Создать двух пользователей (worker и employer)
2. Создать мэтч между ними (принять с обеих сторон)
3. Проверить что диалог создался
4. Отправить сообщение от одного пользователя
5. Проверить получение сообщения у другого

### Проверка через API
```bash
# Получить диалоги
curl -H "Authorization: Bearer {token}" http://localhost:8000/api/v1/messages/conversations

# Отправить сообщение
curl -X POST -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"content": "Тестовое сообщение"}' \
  http://localhost:8000/api/v1/messages/conversations/1
```

## Безопасность

1. **Авторизация** - только участники мэтча могут видеть диалог
2. **WebSocket auth** - токен передается в URL, проверяется при подключении
3. **Валидация** - проверка прав доступа к conversation при каждом запросе
