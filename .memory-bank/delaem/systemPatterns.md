# System Patterns: Delaem

## Архитектура
- Монорепозиторий (backend + frontend)
- REST API + WebSocket для real-time
- Layered architecture на бэке: endpoints → services → models

## Паттерны

### Backend
- **Dependency Injection** через FastAPI Depends
- **Repository pattern** неявно через SQLAlchemy
- **Pydantic schemas** для валидации и сериализации
- Async everywhere

### Frontend
- **Component-based** архитектура
- **Atomic design** (ui → layout → pages)
- **Zustand stores** для глобального состояния
- **Controlled components** для форм

## Структура API
```
/api/v1/
├── auth/       # Регистрация, логин, refresh
├── users/      # Профиль
├── resumes/    # CRUD резюме
├── vacancies/  # CRUD вакансий
├── matches/    # Свайпы, мэтчи
└── messages/   # Чат (REST + WebSocket)
```

## Модели данных
User → Resume (1:1 для worker)
User → Vacancy (1:N для employer)
Match связывает User↔User через resume/vacancy
Conversation → Message (1:N)
