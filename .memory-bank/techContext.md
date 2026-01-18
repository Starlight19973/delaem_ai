# Технический контекст

## Зависимости

### Backend (Python)
```
fastapi>=0.109.0
uvicorn[standard]>=0.27.0
sqlalchemy>=2.0.25
asyncpg>=0.29.0
alembic>=1.13.0
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
bcrypt>=4.0.1,<4.1.0  # Важно: <4.1.0 из-за конфликта
pydantic>=2.6.0
pydantic-settings>=2.1.0
websockets>=12.0
```

### Frontend (React)
```
react: ^18.x
typescript: ^5.x
vite: ^5.x
tailwindcss: ^3.x
framer-motion: ^10.x
zustand: ^4.x
react-router-dom: ^6.x
axios или fetch для API
```

## Docker конфигурация

### Контейнеры
| Сервис | Порт (внешний:внутренний) |
|--------|---------------------------|
| db (PostgreSQL) | 5433:5432 |
| redis | 6379:6379 |
| backend | 8000:8000 |
| frontend | 5173:5173 |

### Переменные окружения
```bash
# Backend
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/delaem
REDIS_URL=redis://redis:6379
SECRET_KEY=your-secret-key

# Frontend
VITE_API_URL=http://backend:8000
```

## Известные проблемы и решения

### 1. bcrypt конфликт
**Проблема:** `bcrypt==4.1.2` конфликтует с `passlib[bcrypt]`
**Решение:** Использовать `bcrypt>=4.0.1,<4.1.0`

### 2. Порт PostgreSQL занят
**Проблема:** Локальный PostgreSQL на порту 5432
**Решение:** Проброс на 5433 в docker-compose.yml

### 3. CORS
**Решение:** Настроен в backend/app/core/config.py
```python
CORS_ORIGINS = ["http://localhost:5173", "http://frontend:5173"]
```

## Команды разработки

```bash
# Запуск всего стека
docker compose up -d --build

# Логи
docker compose logs -f backend
docker compose logs -f frontend

# Миграции (внутри контейнера)
docker exec -it delaem-backend alembic upgrade head

# Тесты
docker exec -it delaem-backend pytest

# Пересборка
docker compose up -d --build backend
```

## База данных

### Схема
- users → resumes (1:many)
- users → vacancies (1:many для employers)
- matches → users (many:many через worker_id/employer_id)
- conversations → messages (1:many)

### Миграции
Используется Alembic. Файлы в `backend/alembic/versions/`
