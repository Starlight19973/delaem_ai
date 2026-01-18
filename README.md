# Delaem

Платформа для поиска работы нового поколения. Свайп-механика + AI-анализ = идеальный мэтч между работодателями и соискателями.

## Особенности

- **Свайп-механика** — удобный просмотр вакансий и резюме в стиле Tinder
- **AI-мэтчинг** — умный алгоритм анализирует совместимость (планируется)
- **Встроенный мессенджер** — общение после взаимного интереса
- **Современный UI** — светлая тема, плавные анимации

## Технологии

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy (async)
- PostgreSQL
- Redis
- JWT авторизация

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Zustand

## Быстрый старт

### Требования
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis (опционально)

### Установка

#### Backend

```bash
cd backend

# Создание виртуального окружения
python -m venv venv
source venv/bin/activate  # Linux/Mac
# или
.\venv\Scripts\activate  # Windows

# Установка зависимостей
pip install -r requirements.txt

# Настройка переменных окружения
cp .env.example .env
# Отредактируйте .env файл

# Запуск сервера
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend

```bash
cd frontend

# Установка зависимостей
npm install

# Запуск dev сервера
npm run dev
```

### Docker

```bash
# Запуск всего стека
docker-compose up -d

# Остановка
docker-compose down
```

## Структура проекта

```
delaem/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Конфигурация, безопасность
│   │   ├── models/       # SQLAlchemy модели
│   │   ├── schemas/      # Pydantic схемы
│   │   ├── services/     # Бизнес-логика
│   │   └── main.py       # Точка входа
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React компоненты
│   │   ├── pages/        # Страницы
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API клиент
│   │   ├── store/        # Zustand store
│   │   └── types/        # TypeScript типы
│   └── package.json
├── docs/
│   ├── AI_INTEGRATION.md
│   ├── MESSENGER.md
│   └── ROADMAP.md
└── docker-compose.yml
```

## API

После запуска backend, документация API доступна по адресам:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Документация

- [AI интеграция](docs/AI_INTEGRATION.md) — план интеграции российских AI-решений
- [Мессенджер](docs/MESSENGER.md) — техническая документация мессенджера
- [Roadmap](docs/ROADMAP.md) — план развития проекта

## Разработка

### Форматирование кода

```bash
# Backend
black backend/
ruff check backend/

# Frontend
npm run lint
```

### Тесты

```bash
# Backend
pytest backend/tests/

# Frontend
npm run test
```

## Лицензия

MIT

## Контакты

- Email: team@delaem.ru
- Telegram: @delaem_support
