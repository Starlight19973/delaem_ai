# Команды для разработки

## Docker (основной способ запуска)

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
docker compose up -d --build frontend
```

## Frontend (без Docker)

```bash
cd frontend

# Установка зависимостей
npm install

# Запуск dev-сервера
npm run dev

# Сборка
npm run build

# Линтинг
npm run lint

# Preview production build
npm run preview
```

## Backend (без Docker)

```bash
cd backend

# Установка зависимостей
pip install -r requirements.txt

# Запуск сервера
uvicorn app.main:app --reload --port 8000

# Тесты
pytest

# Миграции Alembic
alembic upgrade head
alembic revision --autogenerate -m "описание"
```

## Полезные URL

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Git

```bash
git status
git add <files>
git commit -m "message"
git push
```

## Утилиты macOS (Darwin)

```bash
# Поиск файлов
find . -name "*.py"
mdfind -onlyin . "pattern"  # Spotlight search

# Grep
grep -r "pattern" .

# Просмотр портов
lsof -i :8000
```
