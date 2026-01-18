# Техническая реализация мессенджера

## Обзор

Документ описывает архитектуру и план реализации встроенного мессенджера для платформы Delaem.

## Текущий статус

### Реализовано (MVP)
- [x] Базовая модель данных (Conversation, Message)
- [x] REST API для сообщений
- [x] WebSocket endpoint для real-time сообщений
- [x] UI компонент мессенджера

### Требуется реализовать
- [ ] Индикаторы "печатает..."
- [ ] Статусы доставки сообщений
- [ ] Отправка файлов
- [ ] Поиск по сообщениям
- [ ] Push-уведомления
- [ ] Шифрование сообщений

---

## Архитектура

### Компоненты

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Chat UI    │  │  WebSocket   │  │  Notifications│       │
│  │  Component   │  │   Client     │  │    Handler   │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend (FastAPI)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  REST API    │  │  WebSocket   │  │   Message    │       │
│  │  Endpoints   │  │   Handler    │  │   Service    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  PostgreSQL  │  │    Redis     │  │   S3/MinIO   │       │
│  │  (Messages)  │  │  (PubSub)    │  │   (Files)    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

---

## API спецификация

### REST Endpoints

```yaml
# Получить список диалогов
GET /api/v1/messages/conversations
Response:
  - id: int
  - match_id: int
  - last_message: Message
  - unread_count: int
  - participants: User[]

# Получить сообщения диалога
GET /api/v1/messages/conversations/{conversation_id}
Query params:
  - limit: int (default: 50)
  - before: datetime (для пагинации)
Response:
  - messages: Message[]
  - has_more: bool

# Отправить сообщение
POST /api/v1/messages/conversations/{conversation_id}
Body:
  - content: string
  - attachments: File[] (optional)
Response:
  - message: Message

# Отметить как прочитанные
PUT /api/v1/messages/read/{conversation_id}
Response: 204 No Content
```

### WebSocket Protocol

```yaml
# Подключение
ws://api.delaem.ru/api/v1/messages/ws/{token}

# Типы сообщений

# Отправка сообщения
{
  "type": "message",
  "conversation_id": 123,
  "content": "Привет!"
}

# Новое сообщение (от сервера)
{
  "type": "new_message",
  "message": {
    "id": 456,
    "conversation_id": 123,
    "sender_id": 1,
    "content": "Привет!",
    "created_at": "2024-01-15T10:30:00Z"
  }
}

# Статус печати
{
  "type": "typing",
  "conversation_id": 123,
  "is_typing": true
}

# Статус доставки
{
  "type": "delivery_status",
  "message_id": 456,
  "status": "delivered" | "read"
}

# Пинг/Понг для поддержания соединения
{
  "type": "ping"
}
{
  "type": "pong"
}
```

---

## Модели данных

### Расширенная модель Message

```python
class MessageStatus(str, enum.Enum):
    SENT = "sent"
    DELIVERED = "delivered"
    READ = "read"

class MessageType(str, enum.Enum):
    TEXT = "text"
    FILE = "file"
    IMAGE = "image"
    SYSTEM = "system"

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"))
    sender_id = Column(Integer, ForeignKey("users.id"))

    content = Column(Text, nullable=True)
    message_type = Column(Enum(MessageType), default=MessageType.TEXT)
    status = Column(Enum(MessageStatus), default=MessageStatus.SENT)

    # Для файлов
    file_url = Column(String(500), nullable=True)
    file_name = Column(String(255), nullable=True)
    file_size = Column(Integer, nullable=True)

    # Метаданные
    edited_at = Column(DateTime, nullable=True)
    deleted_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
```

### Модель для индикатора "печатает"

```python
# Хранится в Redis
typing_status = {
    "conversation_id": 123,
    "user_id": 1,
    "typing": True,
    "expires_at": timestamp  # TTL 5 секунд
}
```

---

## План реализации

### Фаза 1: Улучшение WebSocket (1 неделя)

```python
# Улучшенный ConnectionManager
class ConnectionManager:
    def __init__(self):
        self.connections: Dict[int, WebSocket] = {}
        self.redis = aioredis.from_url("redis://localhost")

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.connections[user_id] = websocket

        # Подписка на Redis PubSub для масштабируемости
        pubsub = self.redis.pubsub()
        await pubsub.subscribe(f"user:{user_id}")

    async def broadcast_to_conversation(
        self,
        conversation_id: int,
        message: dict,
        exclude_user: int = None
    ):
        participants = await self.get_conversation_participants(conversation_id)
        for user_id in participants:
            if user_id != exclude_user:
                await self.send_personal(user_id, message)
```

### Фаза 2: Статусы и индикаторы (1 неделя)

```python
# Обработка статуса "печатает"
async def handle_typing(
    self,
    user_id: int,
    conversation_id: int,
    is_typing: bool
):
    key = f"typing:{conversation_id}:{user_id}"

    if is_typing:
        await self.redis.setex(key, 5, "1")
    else:
        await self.redis.delete(key)

    await self.broadcast_to_conversation(
        conversation_id,
        {"type": "typing", "user_id": user_id, "is_typing": is_typing},
        exclude_user=user_id
    )
```

### Фаза 3: Отправка файлов (1-2 недели)

```python
# Загрузка файлов
@router.post("/conversations/{id}/upload")
async def upload_file(
    id: int,
    file: UploadFile,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Проверка размера (макс 10MB)
    if file.size > 10 * 1024 * 1024:
        raise HTTPException(400, "File too large")

    # Загрузка в S3/MinIO
    file_url = await upload_to_storage(file)

    # Создание сообщения
    message = Message(
        conversation_id=id,
        sender_id=current_user.id,
        message_type=MessageType.FILE,
        file_url=file_url,
        file_name=file.filename,
        file_size=file.size
    )

    db.add(message)
    await db.commit()

    return message
```

### Фаза 4: Push-уведомления (1 неделя)

```python
# Интеграция с Firebase Cloud Messaging
from firebase_admin import messaging

async def send_push_notification(
    user_id: int,
    title: str,
    body: str,
    data: dict = None
):
    # Получить FCM токен пользователя
    token = await get_user_fcm_token(user_id)

    if not token:
        return

    message = messaging.Message(
        notification=messaging.Notification(
            title=title,
            body=body
        ),
        data=data,
        token=token
    )

    messaging.send(message)
```

### Фаза 5: Шифрование (2 недели)

```python
# End-to-end шифрование (опционально)
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import rsa, padding

class E2EEncryption:
    def __init__(self):
        self.private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048
        )
        self.public_key = self.private_key.public_key()

    def encrypt(self, message: str, recipient_public_key) -> bytes:
        return recipient_public_key.encrypt(
            message.encode(),
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None
            )
        )

    def decrypt(self, ciphertext: bytes) -> str:
        return self.private_key.decrypt(
            ciphertext,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None
            )
        ).decode()
```

---

## Масштабирование

### Горизонтальное масштабирование

```yaml
# docker-compose.yml для масштабирования
version: '3.8'

services:
  api:
    image: delaem-api
    deploy:
      replicas: 3
    environment:
      - REDIS_URL=redis://redis:6379

  redis:
    image: redis:7-alpine

  nginx:
    image: nginx
    ports:
      - "80:80"
    # Балансировка WebSocket соединений
```

### Redis PubSub для синхронизации

```python
# При отправке сообщения публикуем в Redis
async def publish_message(conversation_id: int, message: dict):
    await redis.publish(
        f"conversation:{conversation_id}",
        json.dumps(message)
    )

# Каждый инстанс подписан на свои каналы
async def subscribe_to_conversations(user_id: int):
    conversations = await get_user_conversations(user_id)
    for conv_id in conversations:
        await pubsub.subscribe(f"conversation:{conv_id}")
```

---

## Метрики и мониторинг

### Ключевые метрики

- Время доставки сообщения (p50, p95, p99)
- Количество активных WebSocket соединений
- Количество сообщений в секунду
- Размер очереди недоставленных сообщений

### Prometheus метрики

```python
from prometheus_client import Counter, Histogram, Gauge

messages_sent = Counter(
    'messages_sent_total',
    'Total messages sent'
)

message_latency = Histogram(
    'message_delivery_latency_seconds',
    'Message delivery latency'
)

active_connections = Gauge(
    'websocket_active_connections',
    'Active WebSocket connections'
)
```

---

## Безопасность

### Рекомендации

1. **Rate limiting:** Максимум 60 сообщений в минуту на пользователя
2. **Валидация контента:** Проверка на спам и нецензурную лексику
3. **Аутентификация:** JWT токены для WebSocket
4. **Авторизация:** Проверка доступа к диалогу
5. **Логирование:** Аудит всех сообщений (для модерации)

```python
# Rate limiter
from fastapi_limiter.depends import RateLimiter

@router.post("/conversations/{id}")
@limiter.limit("60/minute")
async def send_message(...):
    ...
```
