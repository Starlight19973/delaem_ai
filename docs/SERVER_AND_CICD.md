# Сервер и CI/CD — Delaem

## Сервер

| Параметр | Значение |
|----------|----------|
| IP | `138.124.15.60` |
| ОС | Ubuntu 24.04.3 LTS |
| Ядро | 6.8.0-90-generic (x86_64) |
| Docker Compose | v2.40.3 |
| Git | 2.43.0 |
| Проект на сервере | `/opt/delaem` |
| Git remote | `https://github.com/Starlight19973/delaem_ai.git` (origin) |

---

## Текущая инфраструктура на сервере

Проект запущен через `docker-compose.prod.yml`. Работают 4 контейнера:

| Контейнер | Образ | Порт (хост:контейнер) | Статус |
|-----------|-------|----------------------|--------|
| `delaem-nginx` | nginx:alpine (multi-stage, собирает фронтенд) | **3000:80** | Up |
| `delaem-backend` | python:3.11-slim (FastAPI + Uvicorn) | **8001:8000** | Up (healthy) |
| `delaem-db` | postgres:15-alpine | **5433:5432** | Up (healthy) |
| `delaem-redis` | redis:7-alpine | **6380:6379** | Up (healthy) |

### Volumes (persistent data)
- `delaem-postgres-data` — данные PostgreSQL
- `delaem-redis-data` — данные Redis

---

## URL-адреса для доступа

### Frontend (через Nginx)
```
http://138.124.15.60:3000
```
Nginx обслуживает собранный React-билд (`/usr/share/nginx/html`), SPA fallback на `index.html`.

### Backend API (напрямую)
```
http://138.124.15.60:8001
```
Прямой доступ к FastAPI (Uvicorn). В продакшне используется через Nginx-прокси.

### Backend API (через Nginx)
```
http://138.124.15.60:3000/api/
```
Все запросы `/api/*` проксируются Nginx на backend.

### Swagger UI (документация API)
```
http://138.124.15.60:3000/docs
http://138.124.15.60:8001/docs     (напрямую)
```

### ReDoc
```
http://138.124.15.60:3000/redoc
http://138.124.15.60:8001/redoc    (напрямую)
```

### OpenAPI JSON
```
http://138.124.15.60:3000/openapi.json
```

---

## Архитектура Nginx

Nginx выполняет роль единой точки входа (порт 3000):

```
Клиент → :3000 (nginx)
              ├── /api/*        → proxy_pass → backend:8000
              ├── /docs         → proxy_pass → backend:8000
              ├── /redoc        → proxy_pass → backend:8000
              ├── /openapi.json → proxy_pass → backend:8000
              ├── /assets/*     → static files (1y cache)
              └── /*            → index.html (SPA fallback)
```

Nginx-образ строится в два этапа (multi-stage):
1. `node:18-alpine` — `npm ci && npm run build` (собирает фронтенд)
2. `nginx:alpine` — копирует `dist/` и `nginx.conf`

---

## Миграции БД

Alembic настроен с async-движком. Текущая ревизия: `52ed1e4cefb1` (head).

```bash
# Применить миграции (внутри контейнера)
docker exec delaem-backend alembic upgrade head

# Проверить статус
docker exec delaem-backend alembic current
```

`alembic/env.py` берёт `DATABASE_URL` из переменной окружения (если задана), иначе из `alembic.ini`.

---

## Переменные окружения (продакшн)

Файл `.env.prod` на сервере:

```
POSTGRES_USER=delaem
POSTGRES_PASSWORD=<секрет>
POSTGRES_DB=delaem
SECRET_KEY=<секрет>
DEBUG=false
```

CORS настроен в `docker-compose.prod.yml`:
```
CORS_ORIGINS=["http://localhost:3000","http://138.124.15.60:3000","http://138.124.15.60"]
```

---

## CI/CD — Что нужно настроить

### Репозиторий
```
https://github.com/Starlight19973/delaem_ai
```

### Стратегия деплоя

**SSH-деплой на сервер** — GitHub Actions подключается к серверу по SSH, делает `git pull`, пересобирает контейнеры, применяет миграции.

Это самый простой и надёжный подход для одного сервера без оркестрации (нет Kubernetes/Swarm).

---

### GitHub Secrets — что добавить

Перейти в **Settings → Secrets and variables → Actions** репозитория и добавить:

| Secret | Значение | Описание |
|--------|----------|----------|
| `SERVER_HOST` | `138.124.15.60` | IP-адрес сервера |
| `SERVER_USER` | `root` | Пользователь SSH |
| `SERVER_SSH_KEY` | *(SSH private key)* | Приватный SSH-ключ для подключения (см. раздел ниже) |
| `POSTGRES_USER` | `delaem` | Пользователь БД |
| `POSTGRES_PASSWORD` | *(текущий пароль)* | Пароль БД |
| `POSTGRES_DB` | `delaem` | Имя базы данных |
| `SECRET_KEY` | *(текущий ключ)* | JWT secret key |

### Подготовка SSH-ключа (сделать один раз)

На локальной машине:
```bash
# 1. Сгенерировать SSH-ключ для деплоя
ssh-keygen -t ed25519 -f ~/.ssh/delaem_deploy -C "github-actions-deploy" -N ""

# 2. Скопировать публичный ключ на сервер
ssh-copy-id -i ~/.ssh/delaem_deploy.pub root@138.124.15.60

# 3. Скопировать содержимое приватного ключа в GitHub Secret SERVER_SSH_KEY
cat ~/.ssh/delaem_deploy
```

---

### GitHub Actions Workflow

Создать файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    name: Deploy to Server
    runs-on: ubuntu-latest

    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.2.0
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SERVER_SSH_KEY }}
          script_stop: true
          script: |
            set -e

            echo "=== Переходим в директорию проекта ==="
            cd /opt/delaem

            echo "=== Получаем последний код ==="
            git fetch origin main
            git reset --hard origin/main

            echo "=== Обновляем .env.prod ==="
            cat > .env.prod << 'ENVEOF'
            POSTGRES_USER=${{ secrets.POSTGRES_USER }}
            POSTGRES_PASSWORD=${{ secrets.POSTGRES_PASSWORD }}
            POSTGRES_DB=${{ secrets.POSTGRES_DB }}
            SECRET_KEY=${{ secrets.SECRET_KEY }}
            DEBUG=false
            ENVEOF

            echo "=== Пересобираем и перезапускаем контейнеры ==="
            docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build

            echo "=== Ждём, пока backend станет healthy ==="
            timeout 120 bash -c '
              until docker inspect --format="{{.State.Health.Status}}" delaem-backend 2>/dev/null | grep -q "healthy"; do
                echo "Ожидание backend..."
                sleep 5
              done
            '

            echo "=== Применяем миграции БД ==="
            docker exec delaem-backend alembic upgrade head

            echo "=== Очищаем неиспользуемые образы ==="
            docker image prune -f

            echo "=== Деплой завершён ==="
            docker compose -f docker-compose.prod.yml ps
```

---

### Что делает пайплайн

1. **Триггер** — push в ветку `main`
2. **SSH подключение** — к серверу `138.124.15.60` через приватный ключ
3. **git pull** — получает последний код (`git reset --hard origin/main`)
4. **docker compose up --build** — пересобирает образы (nginx с фронтендом, backend)
5. **Healthcheck** — ждёт, пока backend станет healthy (до 120 секунд)
6. **Миграции** — `alembic upgrade head` внутри контейнера backend
7. **Cleanup** — удаляет неиспользуемые Docker-образы

### Порядок обновления компонентов

| Компонент | Как обновляется |
|-----------|----------------|
| **Frontend** | Multi-stage build в nginx/Dockerfile: `npm ci → npm run build → copy to nginx` |
| **Backend** | Пересборка образа `backend/Dockerfile`, перезапуск контейнера |
| **БД миграции** | `alembic upgrade head` после запуска backend |
| **Nginx** | Пересобирается вместе с фронтендом (один образ) |

---

### Расширения (опционально, на будущее)

#### 1. Уведомления в Telegram
Добавить шаг в конце workflow:
```yaml
      - name: Notify Telegram
        if: always()
        uses: appleboy/telegram-action@master
        with:
          to: ${{ secrets.TELEGRAM_CHAT_ID }}
          token: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          message: |
            Деплой Delaem: ${{ job.status }}
            Коммит: ${{ github.sha }}
            Автор: ${{ github.actor }}
```

#### 2. Healthcheck после деплоя
```yaml
      - name: Verify deployment
        run: |
          sleep 10
          curl -f http://138.124.15.60:3000 || exit 1
          curl -f http://138.124.15.60:3000/docs || exit 1
```

#### 3. Rollback при ошибке
Перед `git reset --hard` сохранять текущий коммит:
```bash
PREV_COMMIT=$(git rev-parse HEAD)
# ... деплой ...
# при ошибке:
git reset --hard $PREV_COMMIT
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

#### 4. Отдельный job для тестов
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: |
          cd backend
          pip install -r requirements.txt
          pytest tests/ -v

  deploy:
    needs: test
    # ... текущий deploy job ...
```

---

### Чек-лист для запуска CI/CD

- [ ] Сгенерировать SSH-ключ `delaem_deploy` (ed25519)
- [ ] Добавить публичный ключ на сервер в `~/.ssh/authorized_keys`
- [ ] Добавить в GitHub Secrets: `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`
- [ ] Добавить в GitHub Secrets: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `SECRET_KEY`
- [ ] Создать файл `.github/workflows/deploy.yml` в репозитории
- [ ] Сделать push в main и проверить, что пайплайн отработал
- [ ] Проверить http://138.124.15.60:3000 после деплоя
