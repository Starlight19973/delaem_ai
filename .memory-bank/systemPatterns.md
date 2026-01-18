# Архитектурные паттерны проекта

## Backend (FastAPI)

### Структура
```
backend/app/
├── api/v1/endpoints/  # Роутеры
├── core/              # Конфиг, безопасность
├── models/            # SQLAlchemy модели
├── schemas/           # Pydantic схемы
├── services/          # Бизнес-логика
└── utils/             # Хелперы
```

### Паттерны
- **Repository Pattern** — доступ к данным через services/
- **Dependency Injection** — FastAPI Depends()
- **Async/Await** — все операции асинхронные
- **JWT Auth** — access (15 мин) + refresh (7 дней) токены

### Модели данных
1. **User** — id, email, password_hash, role, avatar
2. **Resume** — title, description, salary_expectation, skills, experience
3. **Vacancy** — title, description, salary_min/max, requirements, location
4. **Match** — worker_id, employer_id, status, compatibility_score
5. **Conversation/Message** — для чата после мэтча

### Роли пользователей
- `worker` — соискатель
- `employer` — работодатель
- `admin` — администратор

---

## Frontend (React)

### Структура
```
frontend/src/
├── components/   # UI компоненты
├── pages/        # Страницы
├── stores/       # Zustand сторы
├── services/     # API клиент
└── types/        # TypeScript типы
```

### Паттерны
- **Zustand** — стейт менеджмент (authStore, matchStore)
- **React Router v6** — маршрутизация
- **Tailwind CSS** — стилизация
- **Framer Motion** — анимации свайпов

### Страницы
1. `/` — HomePage (лендинг)
2. `/login` — LoginPage
3. `/register` — RegisterPage
4. `/dashboard` — DashboardPage (защищённая)
5. `/swipe` — SwipePage (защищённая)
6. `/messages` — MessagesPage (защищённая)
7. `/profile` — ProfilePage (защищённая)

### UI компоненты
- Button, Card, Input, Badge — базовые
- SwipeCard — карточка для свайпа с жестами
- ChatMessage — сообщение в чате

---

## API Conventions

### URL паттерн
`/api/v1/{resource}` — REST endpoints

### Авторизация
- Header: `Authorization: Bearer {access_token}`
- Refresh: `POST /api/v1/auth/refresh` с refresh_token

### Ответы
```json
{
  "data": {...},
  "message": "success"
}
```

### Ошибки
```json
{
  "detail": "Error message"
}
```
