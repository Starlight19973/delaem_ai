# Delaem - Обзор проекта

## Назначение
**Delaem** — платформа поиска работы и подбора кандидатов, сочетающая функционал HeadHunter с механикой свайпов Tinder. Ориентирована на российский рынок (152-ФЗ о персональных данных).

## Технологический стек

### Backend (Python)
- FastAPI — асинхронный веб-фреймворк
- SQLAlchemy 2.0 — ORM с async поддержкой
- PostgreSQL 15 — база данных (порт 5433)
- Redis 7 — кэширование и WebSocket pub/sub
- Alembic — миграции БД
- JWT — аутентификация (access + refresh токены)

### Frontend (React)
- React 18 + TypeScript
- Vite — сборщик
- Tailwind CSS — стилизация (светлая тема)
- Framer Motion — анимации свайпов
- Zustand — state management
- React Router 6 — маршрутизация

### Инфраструктура
- Docker Compose для оркестрации
- Порты: Frontend (5173), Backend (8000), PostgreSQL (5433), Redis (6379)

## Структура кодовой базы

```
backend/
├── app/
│   ├── api/v1/endpoints/    # API эндпоинты (auth, users, resumes, vacancies, matches, messages)
│   ├── core/                # config, database, security
│   ├── models/              # SQLAlchemy модели (User, Resume, Vacancy, Match, Message)
│   ├── schemas/             # Pydantic схемы
│   └── services/            # Бизнес-логика
│   └── main.py              # Entry point

frontend/
├── src/
│   ├── components/          # UI (Button, Card, Input, Badge), layout (Navbar, Layout)
│   ├── pages/               # HomePage, LoginPage, RegisterPage, DashboardPage, SwipePage, MessagesPage, ProfilePage
│   ├── services/            # API клиент (api.ts)
│   ├── store/               # Zustand (authStore.ts)
│   └── types/               # TypeScript типы
```

## Роли пользователей
- **worker** — соискатель (создаёт резюме, свайпает вакансии)
- **employer** — работодатель (создаёт вакансии, свайпает резюме)
- **admin** — администратор

## Ключевые сущности
- User (пользователь)
- Resume (резюме соискателя)
- Vacancy (вакансия работодателя)
- Match (мэтч/свайп)
- Conversation/Message (чат после взаимного мэтча)

## Текущий статус
- ✅ Структура проекта
- ✅ Docker инфраструктура
- ✅ Backend API (базовые эндпоинты)
- ✅ Frontend UI (базовые страницы)
- 🔄 Интеграция фронта с бэком
- 📋 Планируется: ИИ-сервисы, парсинг резюме, matching algorithm
