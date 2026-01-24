# Technical Context: Delaem

## Стек технологий

### Backend
- **FastAPI** (Python) — async веб-фреймворк
- **SQLAlchemy 2.0** — ORM с async поддержкой
- **PostgreSQL 15** — основная БД
- **Redis 7** — кэширование, WebSocket pub/sub
- **Alembic** — миграции
- **JWT** — аутентификация

### Frontend  
- **React 18** + **TypeScript**
- **Vite** — сборщик
- **Tailwind CSS** — стили
- **Framer Motion** — анимации
- **Zustand** — state management

### Инфраструктура
- **Docker Compose**
- Порты: 5173 (frontend), 8000 (backend), 5433 (postgres), 6379 (redis)

## Зависимости
См. `backend/requirements.txt` и `frontend/package.json`

## Команды запуска
```bash
docker compose up -d --build  # Полный стек
docker compose logs -f        # Логи
```
