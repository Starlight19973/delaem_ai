# План: деплой Delaem на сервер 138.124.15.60

## Текущее состояние сервера

| Ресурс | Значение |
|--------|---------|
| OS | Ubuntu, kernel 6.8.0 |
| RAM | 8GB (6.6GB свободно) |
| Диск | 58GB (14GB свободно) |
| Существующий проект | neuromagic в /opt/neuromagic |

### Занятые порты (neuromagic + другие)
- **22** — SSH
- **80** — neuromagic nginx (HTTP)
- **443** — neuromagic nginx (HTTPS)
- **5432** — neuromagic PostgreSQL
- **8000** — neuromagic app
- **9090-9092** — prometheus/node/outline
- **7894, 41021** — outline shadowbox

### Порты для Delaem (свободные)
- **5433** — PostgreSQL
- **6380** — Redis
- **8001** — Backend (FastAPI)
- **3000** — Nginx (frontend + reverse proxy)

---

## Шаги деплоя

### 1. Подготовка production-конфигов (локально)

**1.1** Создать `docker-compose.prod.yml` в корне проекта:
- `delaem-db` (postgres:15-alpine) — порт 5433, своя сеть `delaem-network`
- `delaem-redis` (redis:7-alpine) — порт 6380
- `delaem-backend` (build ./backend) — порт 8001, без `--reload`, зависит от db+redis
- `delaem-nginx` (build ./nginx) — порт 3000, зависит от backend
  - Сервит собранный frontend (static files)
  - Проксирует `/api` на backend:8000
  - Проксирует `/ws` на backend:8000 (WebSocket)

**1.2** Создать `frontend/Dockerfile.prod` (multi-stage build):
- Stage 1: node:18-alpine — `npm ci && npm run build`
- Stage 2: output — только папка `dist/`

**1.3** Создать `nginx/` директорию с:
- `Dockerfile` — nginx:alpine + копирование собранного frontend из build stage + конфиг
- `nginx.conf` — раздача static, проксирование /api и /ws к backend

**1.4** Создать `.env.prod` с production-значениями:
- Новый SECRET_KEY
- DEBUG=false
- Правильные DATABASE_URL / REDIS_URL

### 2. Коммит и пуш конфигов

Запушить все production-файлы в репозиторий `delaem_ai`.

### 3. Развёртывание на сервере

**3.1** SSH на сервер, клонировать репо:
```
mkdir -p /opt/delaem
git clone git@github.com:Starlight19973/delaem_ai.git /opt/delaem
```

**3.2** Создать `.env.prod` на сервере (с реальными секретами).

**3.3** Запустить:
```
cd /opt/delaem
docker compose -f docker-compose.prod.yml up -d --build
```

**3.4** Проверить:
- http://138.124.15.60:3000 — frontend
- http://138.124.15.60:8001/docs — Swagger API

### 4. Подготовка к домену

Добавить server block в `/opt/neuromagic/nginx/nginx.conf` для будущего домена delaem:
```nginx
server {
    listen 80;
    server_name delaem.ru www.delaem.ru;  # заменить на реальный домен
    location / {
        proxy_pass http://138.124.15.60:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```
Это будет сделано когда домен будет куплен.

---

## Файлы, которые будут созданы

| Файл | Описание |
|------|----------|
| `docker-compose.prod.yml` | Production compose с отдельными портами |
| `nginx/Dockerfile` | Multi-stage: собирает frontend + nginx |
| `nginx/nginx.conf` | Раздача static + proxy /api,/ws |
| `.env.prod.example` | Шаблон production env |
| `backend/Dockerfile` | Без изменений (уже подходит для prod) |

## Проверка

1. `docker compose -f docker-compose.prod.yml ps` — все 4 контейнера running
2. `curl http://138.124.15.60:3000` — HTML frontend
3. `curl http://138.124.15.60:3000/api/v1/auth/login` — API отвечает
4. Нет конфликтов: `docker ps` — neuromagic контейнеры тоже работают
5. http://138.124.15.60 — neuromagic по-прежнему работает
