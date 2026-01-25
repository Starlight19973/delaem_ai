# DELAEM - Платформа для поиска работы

## Описание проекта

**Delaem** — это современная платформа для поиска работы и подбора кандидатов, сочетающая функционал HeadHunter и механику свайпов Tinder. Проект ориентирован на российский рынок и должен соответствовать законодательству РФ (152-ФЗ о персональных данных).

## Технологический стек

### Backend (Python)
- **FastAPI** — асинхронный веб-фреймворк
- **SQLAlchemy 2.0** — ORM с async поддержкой
- **PostgreSQL 15** — основная база данных
- **Redis 7** — кэширование и WebSocket pub/sub
- **Alembic** — миграции базы данных
- **JWT** — аутентификация (access + refresh токены)
- **WebSockets** — real-time мессенджер

### Frontend (React)
- **React 18** + **TypeScript**
- **Vite** — сборщик
- **Tailwind CSS** — стилизация (светлая тема)
- **Framer Motion** — анимации свайпов
- **Zustand** — state management
- **React Router 6** — маршрутизация

### Инфраструктура
- **Docker Compose** — оркестрация контейнеров
- Порты: Frontend (5173), Backend (8000), PostgreSQL (5433), Redis (6379)

## Структура проекта

```
delaem/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/    # API эндпоинты
│   │   │   ├── auth.py          # Регистрация, логин, токены
│   │   │   ├── users.py         # Профиль пользователя
│   │   │   ├── resumes.py       # CRUD резюме
│   │   │   ├── vacancies.py     # CRUD вакансий
│   │   │   ├── matches.py       # Свайпы и мэтчи
│   │   │   └── messages.py      # Мессенджер (WebSocket + REST)
│   │   ├── core/                # Конфигурация, безопасность
│   │   ├── models/              # SQLAlchemy модели
│   │   ├── schemas/             # Pydantic схемы
│   │   ├── services/            # Бизнес-логика
│   │   └── utils/               # Утилиты
│   ├── alembic/                 # Миграции БД
│   ├── tests/                   # Тесты
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # UI компоненты (Button, Card, Input, Badge)
│   │   ├── pages/               # Страницы приложения
│   │   │   ├── HomePage.tsx     # Лендинг
│   │   │   ├── LoginPage.tsx    # Авторизация
│   │   │   ├── RegisterPage.tsx # Регистрация
│   │   │   ├── DashboardPage.tsx # Дашборд
│   │   │   ├── SwipePage.tsx    # Свайп-интерфейс (Tinder-стиль)
│   │   │   ├── MessagesPage.tsx # Чат
│   │   │   └── ProfilePage.tsx  # Профиль/резюме
│   │   ├── stores/              # Zustand сторы
│   │   ├── services/            # API клиент
│   │   └── types/               # TypeScript типы
│   └── vite.config.ts
├── docs/
│   ├── AI_INTEGRATION.md        # Документация по ИИ (1243 строки)
│   ├── MESSENGER.md             # Документация мессенджера
│   └── ROADMAP.md               # Дорожная карта
└── docker-compose.yml
```

## Роли пользователей

1. **worker** — соискатель (создаёт резюме, свайпает вакансии)
2. **employer** — работодатель (создаёт вакансии, свайпает резюме)
3. **admin** — администратор системы

## Ключевые сущности

### User (Пользователь)
- email, пароль, роль, аватар
- связь с резюме или вакансиями

### Resume (Резюме)
- заголовок, описание, зарплатные ожидания
- навыки (skills), опыт работы (experience), образование (education)

### Vacancy (Вакансия)
- название, описание, зарплатная вилка
- требования, локация, тип занятости

### Match (Мэтч)
- связь соискатель-работодатель
- статусы: pending, accepted, rejected
- compatibility_score — коэффициент совместимости от ИИ

### Conversation/Message (Чат)
- разблокируется после взаимного мэтча
- real-time через WebSocket

## ИИ-модуль (планируется)

Подробная документация: `docs/AI_INTEGRATION.md`

### Модули ИИ:
1. **ResumeParser** — парсинг и структуризация резюме (NER, ruBERT)
2. **VacancyAnalyzer** — анализ вакансий
3. **MatchingEngine** — семантический матчинг (Sentence-BERT, cosine similarity)
4. **RecommendationEngine** — персональные рекомендации

### Российские ИИ-провайдеры:
- **YandexGPT** — через Yandex Cloud API
- **GigaChat** (Сбер) — альтернатива
- **ruBERT** — для NER и эмбеддингов

### Этика и compliance:
- Митигация bias (FairMatchingEngine)
- Explainable AI — объяснение решений
- Соответствие 152-ФЗ

## Команды запуска

```bash
# Запуск всего стека
docker compose up -d --build

# Просмотр логов
docker compose logs -f backend
docker compose logs -f frontend

# Остановка
docker compose down

# Пересборка конкретного сервиса
docker compose up -d --build backend
```

## API Endpoints

### Аутентификация
- `POST /api/v1/auth/register` — регистрация
- `POST /api/v1/auth/login` — логин (возвращает access + refresh токены)
- `POST /api/v1/auth/refresh` — обновление токена

### Пользователи
- `GET /api/v1/users/me` — текущий пользователь
- `PUT /api/v1/users/me` — обновление профиля

### Резюме
- `GET /api/v1/resumes/` — список резюме
- `POST /api/v1/resumes/` — создать резюме
- `GET /api/v1/resumes/{id}` — получить резюме
- `PUT /api/v1/resumes/{id}` — обновить
- `DELETE /api/v1/resumes/{id}` — удалить

### Вакансии
- `GET /api/v1/vacancies/` — список вакансий
- `POST /api/v1/vacancies/` — создать вакансию
- `GET /api/v1/vacancies/{id}` — получить
- `PUT /api/v1/vacancies/{id}` — обновить
- `DELETE /api/v1/vacancies/{id}` — удалить

### Мэтчи (свайпы)
- `POST /api/v1/matches/` — создать мэтч (свайп вправо)
- `GET /api/v1/matches/` — мои мэтчи
- `PUT /api/v1/matches/{id}/respond` — ответить на мэтч

### Сообщения
- `GET /api/v1/messages/conversations` — список диалогов
- `GET /api/v1/messages/conversations/{id}` — сообщения диалога
- `POST /api/v1/messages/` — отправить сообщение
- `WebSocket /api/v1/messages/ws/{conversation_id}` — real-time чат

## Текущий статус

### Готово:
- [x] Структура проекта
- [x] Docker инфраструктура
- [x] Backend API (базовые эндпоинты)
- [x] Frontend UI (базовые страницы)
- [x] Документация ИИ-модуля
- [x] Документация мессенджера

### В процессе:
- [ ] Интеграция фронта с бэком
- [ ] Авторизация на фронте
- [ ] Свайп-механика с API

### Планируется:
- [ ] Реализация ИИ-сервисов
- [ ] Парсинг резюме
- [ ] Matching algorithm
- [ ] Push-уведомления
- [ ] Мобильное приложение

## Переменные окружения

### Backend (.env)
```
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/delaem
REDIS_URL=redis://redis:6379
SECRET_KEY=your-secret-key
DEBUG=true
```

### Docker Compose (.env)
```
SECRET_KEY=delaem-super-secret-key
DEBUG=true
```

## Правила разработки (ОБЯЗАТЕЛЬНО)

> **Подробная документация:** `docs/DEVELOPMENT_RULES.md`

### Архитектурный принцип: Backend-First

**ВСЯ бизнес-логика и работа с данными — на бэкенде. Фронтенд только отображает.**

#### Backend (FastAPI + PostgreSQL):
- ✅ Вся работа с базой данных (CRUD операции)
- ✅ Валидация данных (Pydantic схемы)
- ✅ Обработка ошибок с понятными сообщениями на русском
- ✅ Бизнес-логика (матчинг, проверки, расчёты)
- ✅ Аутентификация и авторизация

#### Frontend (React + TypeScript):
- ✅ Отображение данных из API
- ✅ Отправка запросов на бэкенд
- ✅ Показ ошибок пользователю (из ответа API)
- ✅ UI/UX, анимации, формы
- ❌ НЕ хранить бизнес-логику
- ❌ НЕ делать расчёты, которые должны быть на сервере
- ❌ НЕ дублировать валидацию (только базовая для UX)

#### Обработка ошибок:
```python
# Backend: всегда возвращать понятные сообщения
raise HTTPException(
    status_code=400,
    detail="У вас уже есть резюме. Используйте обновление."
)
```

```typescript
// Frontend: показывать ошибки из API
catch (err: any) {
  setError(err.message || 'Произошла ошибка')
}
```

## Важные заметки для разработки

1. **Все тексты на русском** — UI, сообщения об ошибках, документация
2. **Тёмная тема** — основной дизайн (dark mode)
3. **Анимации** — использовать Framer Motion для свайпов
4. **API документация** — доступна на http://localhost:8000/docs
5. **Типизация** — строгая типизация на фронте (TypeScript) и бэке (Pydantic)
6. **Async everywhere** — весь backend асинхронный
7. **Backend-First** — см. раздел "Правила разработки"

## Контакты и ссылки

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
