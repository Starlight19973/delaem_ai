# MinIO — Хранилище файлов и изображений

## Что такое MinIO

**MinIO** — объектное хранилище с открытым исходным кодом, полностью совместимое с Amazon S3 API. Развёртывается локально через Docker, не требует облачных сервисов.

### Почему MinIO

- **Бесплатно** — лицензия AGPLv3, для коммерческого использования есть Enterprise-лицензия
- **S3-совместимость** — любой S3-клиент (boto3, minio-py) работает без изменений
- **Самохостинг** — данные хранятся на нашем сервере, соответствие 152-ФЗ
- **Без ограничений** — лимит только по дисковому пространству
- **Веб-консоль** — встроенный UI для управления файлами (порт 9001)

### Что будем хранить

- Аватары пользователей
- Фотографии для резюме
- Логотипы компаний
- Прикрепляемые файлы (PDF резюме, документы)

---

## Docker Compose

Добавить сервис `minio` в `docker-compose.yml`:

```yaml
services:
  # ... существующие сервисы (db, redis, backend, frontend)

  minio:
    image: quay.io/minio/minio:latest
    container_name: delaem_minio
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"   # S3 API
      - "9001:9001"   # Веб-консоль
    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER:-minioadmin}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD:-minioadmin123}
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "mc", "ready", "local"]
      interval: 30s
      timeout: 10s
      retries: 3
    restart: unless-stopped

volumes:
  postgres_data:
  minio_data:
```

### Переменные окружения (.env)

```env
# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin123
MINIO_ENDPOINT=minio:9000
MINIO_BUCKET=delaem-files
```

---

## Backend — Подключение к MinIO

### 1. Установка SDK

Добавить в `requirements.txt`:

```
minio>=7.2.0
```

### 2. Конфигурация

`backend/app/core/config.py` — добавить настройки:

```python
# MinIO
MINIO_ENDPOINT: str = "minio:9000"
MINIO_ACCESS_KEY: str = "minioadmin"
MINIO_SECRET_KEY: str = "minioadmin123"
MINIO_BUCKET: str = "delaem-files"
MINIO_SECURE: bool = False  # True для HTTPS в продакшене
```

### 3. Клиент MinIO

`backend/app/core/storage.py`:

```python
from minio import Minio
from minio.error import S3Error
from ..core.config import settings
import io
import uuid
from datetime import timedelta

# Инициализация клиента
minio_client = Minio(
    endpoint=settings.MINIO_ENDPOINT,
    access_key=settings.MINIO_ACCESS_KEY,
    secret_key=settings.MINIO_SECRET_KEY,
    secure=settings.MINIO_SECURE,
)


def ensure_bucket():
    """Создать бакет, если не существует."""
    bucket = settings.MINIO_BUCKET
    if not minio_client.bucket_exists(bucket):
        minio_client.make_bucket(bucket)


async def upload_file(
    file_data: bytes,
    filename: str,
    content_type: str = "application/octet-stream",
    folder: str = "uploads",
) -> str:
    """
    Загрузить файл в MinIO.

    Возвращает object_name (путь в бакете).
    """
    ext = filename.rsplit(".", 1)[-1] if "." in filename else ""
    object_name = f"{folder}/{uuid.uuid4().hex}.{ext}"

    minio_client.put_object(
        bucket_name=settings.MINIO_BUCKET,
        object_name=object_name,
        data=io.BytesIO(file_data),
        length=len(file_data),
        content_type=content_type,
    )
    return object_name


def get_presigned_url(object_name: str, expires: int = 3600) -> str:
    """
    Получить временную ссылку на файл.

    Args:
        object_name: Путь к объекту в бакете
        expires: Время жизни ссылки в секундах (по умолчанию 1 час)
    """
    return minio_client.presigned_get_object(
        bucket_name=settings.MINIO_BUCKET,
        object_name=object_name,
        expires=timedelta(seconds=expires),
    )


def delete_file(object_name: str):
    """Удалить файл из MinIO."""
    minio_client.remove_object(
        bucket_name=settings.MINIO_BUCKET,
        object_name=object_name,
    )
```

### 4. Инициализация при старте

`backend/app/main.py` — создать бакет при запуске:

```python
from .core.storage import ensure_bucket

@app.on_event("startup")
async def startup():
    ensure_bucket()
```

---

## API Endpoints для загрузки файлов

`backend/app/api/v1/endpoints/files.py`:

```python
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from ....core.storage import upload_file, get_presigned_url, delete_file
from ....models.user import User
from ...deps import get_current_user

router = APIRouter(prefix="/files", tags=["Files"])

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/upload/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Загрузить аватар пользователя."""
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Допустимые форматы: JPEG, PNG, WebP, GIF"
        )

    file_data = await file.read()

    if len(file_data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Максимальный размер файла — 10 МБ"
        )

    object_name = await upload_file(
        file_data=file_data,
        filename=file.filename,
        content_type=file.content_type,
        folder=f"avatars/{current_user.id}",
    )

    # TODO: сохранить object_name в user.avatar_url в БД

    return {
        "object_name": object_name,
        "url": get_presigned_url(object_name),
    }


@router.post("/upload/document")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Загрузить документ (резюме PDF и т.д.)."""
    allowed_types = {
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Допустимые форматы: PDF, DOC, DOCX"
        )

    file_data = await file.read()

    if len(file_data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Максимальный размер файла — 10 МБ"
        )

    object_name = await upload_file(
        file_data=file_data,
        filename=file.filename,
        content_type=file.content_type,
        folder=f"documents/{current_user.id}",
    )

    return {
        "object_name": object_name,
        "url": get_presigned_url(object_name),
    }


@router.get("/url/{object_name:path}")
async def get_file_url(
    object_name: str,
    current_user: User = Depends(get_current_user),
):
    """Получить временную ссылку на файл."""
    return {"url": get_presigned_url(object_name)}
```

### Регистрация роутера

`backend/app/api/v1/router.py`:

```python
from .endpoints.files import router as files_router

api_router.include_router(files_router)
```

---

## Frontend — Загрузка файлов

### API-клиент

`frontend/src/services/api.ts` — добавить:

```typescript
export const filesApi = {
  uploadAvatar: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/files/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  uploadDocument: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/files/upload/document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  getFileUrl: (objectName: string) =>
    api.get(`/files/url/${objectName}`),
}
```

### Компонент загрузки аватара

```tsx
import { useState, useRef } from 'react'
import { Camera } from 'lucide-react'
import { filesApi } from '../services/api'

interface AvatarUploadProps {
  currentUrl?: string
  onUploaded: (objectName: string, url: string) => void
}

export default function AvatarUpload({ currentUrl, onUploaded }: AvatarUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(currentUrl)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Превью
    setPreview(URL.createObjectURL(file))
    setUploading(true)

    try {
      const res = await filesApi.uploadAvatar(file)
      onUploaded(res.data.object_name, res.data.url)
    } catch {
      setPreview(currentUrl)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      className="relative w-24 h-24 rounded-2xl overflow-hidden cursor-pointer group"
    >
      {preview ? (
        <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-surface-100 flex items-center justify-center">
          <Camera className="text-surface-400" size={32} />
        </div>
      )}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <Camera className="text-white" size={20} />
      </div>
      {uploading && (
        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-accent-500" />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
```

---

## Структура файлов в бакете

```
delaem-files/
├── avatars/
│   ├── {user_id}/
│   │   └── a1b2c3d4.jpg
├── documents/
│   ├── {user_id}/
│   │   └── e5f6g7h8.pdf
└── logos/
    ├── {user_id}/
    │   └── i9j0k1l2.png
```

---

## Безопасность

1. **Presigned URLs** — файлы не доступны напрямую, только по временным ссылкам (по умолчанию 1 час)
2. **Валидация типов** — разрешены только определённые MIME-типы
3. **Лимит размера** — максимум 10 МБ на файл
4. **Изоляция** — файлы каждого пользователя в отдельной папке
5. **UUID имена** — оригинальные имена файлов не сохраняются (предотвращение path traversal)

---

## Порты

| Сервис | Порт | Назначение |
|--------|------|------------|
| MinIO API | 9000 | S3-совместимый API |
| MinIO Console | 9001 | Веб-интерфейс управления |

Веб-консоль доступна по адресу: `http://localhost:9001`
Логин: `minioadmin` / `minioadmin123` (по умолчанию)

---

## Порядок реализации

1. Добавить MinIO в `docker-compose.yml`
2. Добавить `minio>=7.2.0` в `requirements.txt`
3. Создать `backend/app/core/storage.py` (клиент MinIO)
4. Добавить настройки в `config.py`
5. Создать `backend/app/api/v1/endpoints/files.py`
6. Зарегистрировать роутер в `router.py`
7. Добавить поле `avatar_url` в модель User (миграция Alembic)
8. Реализовать загрузку на фронтенде
9. `docker compose up -d --build`
