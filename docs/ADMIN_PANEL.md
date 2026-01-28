# 🛡️ Админ-панель платформы Delaem — Полная реализация

> **Проект:** Delaem — Tinder-style свайпы + AI для поиска работы  
> **Стек:** FastAPI (async), SQLAlchemy 2.0, PostgreSQL, Redis, React 18, TypeScript, Tailwind CSS  
> **Дата:** Июль 2025  
> **Версия документа:** 1.0

---

## Содержание

1. [Анализ текущей архитектуры](#1-анализ-текущей-архитектуры)
2. [Архитектура админ-панели](#2-архитектура-админ-панели)
3. [RBAC — Система ролей и пермишенов](#3-rbac--система-ролей-и-пермишенов)
4. [SQL-миграции](#4-sql-миграции)
5. [Backend: Общая инфраструктура](#5-backend-общая-инфраструктура)
6. [Frontend: Общая инфраструктура](#6-frontend-общая-инфраструктура)
7. [Модуль 1: Дашборд](#7-модуль-1-дашборд)
8. [Модуль 2: Управление пользователями](#8-модуль-2-управление-пользователями)
9. [Модуль 3: Модерация контента](#9-модуль-3-модерация-контента)
10. [Модуль 4: Мэтчи и свайпы](#10-модуль-4-мэтчи-и-свайпы)
11. [Модуль 5: Мессенджер](#11-модуль-5-мессенджер)
12. [Модуль 6: AI-модуль](#12-модуль-6-ai-модуль)
13. [Модуль 7: Монетизация](#13-модуль-7-монетизация)
14. [Модуль 8: Аналитика](#14-модуль-8-аналитика)
15. [Модуль 9: Настройки платформы](#15-модуль-9-настройки-платформы)
16. [Модуль 10: Логи и аудит](#16-модуль-10-логи-и-аудит)
17. [Структура файлов](#17-структура-файлов)
18. [Roadmap внедрения](#18-roadmap-внедрения)

---

## 1. Анализ текущей архитектуры

### Текущее состояние проекта

**Backend (`backend/app/`):**
- **Модели:** `User`, `Resume` (+ Skill, Experience, Education, Language), `Vacancy` (+ VacancyRequirement), `Match`, `Conversation`, `Message`
- **Роли:** `UserRole` — `worker`, `employer`, `admin` (enum, но admin не используется)
- **Авторизация:** JWT (access + refresh tokens), HTTPBearer
- **Зависимости:** `get_current_user`, `get_current_worker`, `get_current_employer` — нет `get_current_admin`
- **Роутеры:** `/api/v1/auth`, `/api/v1/users`, `/api/v1/resumes`, `/api/v1/vacancies`, `/api/v1/matches`, `/api/v1/messages`, `/api/v1/swipe`
- **БД:** AsyncPG + SQLAlchemy 2.0, Alembic для миграций

**Frontend (`frontend/src/`):**
- **Маршруты:** `/`, `/login`, `/register`, `/dashboard`, `/employer`, `/swipe`, `/messages`, `/profile`, `/about`, `/contacts`, `/privacy`, `/terms`
- **State:** Zustand (`authStore`)
- **API:** Axios с interceptors (auto-auth, error handling)
- **Типы:** полная типизация (`types/index.ts`)

### Что отсутствует для админки

| Компонент | Статус | Нужно сделать |
|-----------|--------|---------------|
| Admin role с гранулярными пермишенами | ❌ | Расширить UserRole, создать RBAC |
| Роутер `/api/v1/admin/` | ❌ | Создать отдельный router |
| Audit log | ❌ | Модель + middleware |
| Модерация контента | ❌ | Статусы для резюме/вакансий |
| AI-мониторинг | ❌ | Модель AIRequestLog |
| Платёжная система | ❌ | Модели Subscription, Payment |
| Feature flags | ❌ | Модель PlatformSetting |
| Rate limiting | ❌ | Redis-based middleware |
| Admin-guard на фронте | ❌ | HOC/Route guard |
| Admin UI | ❌ | Полный набор страниц и компонентов |

---

## 2. Архитектура админ-панели

### Общая схема

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND                                │
│  /admin/*  ← AdminGuard (role check)                        │
│  ├── /admin/dashboard                                        │
│  ├── /admin/users                                            │
│  ├── /admin/moderation                                       │
│  ├── /admin/matches                                          │
│  ├── /admin/messenger                                        │
│  ├── /admin/ai                                               │
│  ├── /admin/monetization                                     │
│  ├── /admin/analytics                                        │
│  ├── /admin/settings                                         │
│  └── /admin/audit                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/WS
┌──────────────────────▼──────────────────────────────────────┐
│                      BACKEND                                 │
│  /api/v1/admin/*  ← require_admin_role() dependency         │
│  ├── RateLimiter middleware (Redis)                          │
│  ├── AuditLog middleware (auto-log all mutations)            │
│  ├── RBAC permission checker                                 │
│  └── Separate router per module                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              PostgreSQL + Redis                              │
│  Новые таблицы:                                              │
│  ├── admin_roles (RBAC)                                      │
│  ├── admin_permissions                                       │
│  ├── audit_logs                                              │
│  ├── content_moderation_queue                                │
│  ├── reports (жалобы)                                        │
│  ├── ai_request_logs                                         │
│  ├── subscriptions                                           │
│  ├── payments                                                │
│  ├── platform_settings                                       │
│  └── feature_flags                                           │
└─────────────────────────────────────────────────────────────┘
```

### Принципы

1. **Изоляция:** Весь admin-код в отдельных директориях (`backend/app/api/v1/admin/`, `frontend/src/admin/`)
2. **RBAC:** Каждый эндпоинт защищён конкретным permission
3. **Аудит:** Все мутации (POST/PUT/PATCH/DELETE) логируются автоматически
4. **Rate limiting:** Redis-based, отдельные лимиты для admin-эндпоинтов
5. **Superadmin seed:** Начальная миграция создаёт superadmin

---

## 3. RBAC — Система ролей и пермишенов

### 3.1 Роли

| Роль | Описание | Уровень доступа |
|------|----------|-----------------|
| `superadmin` | Полный доступ ко всему | Все пермишены |
| `moderator` | Модерация контента, управление жалобами | Контент + пользователи (read/moderate) |
| `support` | Работа с обращениями пользователей | Жалобы + мессенджер + пользователи (read) |
| `analyst` | Только просмотр аналитики | Дашборд + аналитика (read-only) |

### 3.2 Матрица пермишенов

| Пермишен | superadmin | moderator | support | analyst |
|----------|:----------:|:---------:|:-------:|:-------:|
| `dashboard.view` | ✅ | ✅ | ✅ | ✅ |
| `users.view` | ✅ | ✅ | ✅ | ❌ |
| `users.edit` | ✅ | ❌ | ❌ | ❌ |
| `users.ban` | ✅ | ✅ | ❌ | ❌ |
| `users.verify` | ✅ | ✅ | ❌ | ❌ |
| `users.change_role` | ✅ | ❌ | ❌ | ❌ |
| `users.delete` | ✅ | ❌ | ❌ | ❌ |
| `content.view` | ✅ | ✅ | ❌ | ❌ |
| `content.moderate` | ✅ | ✅ | ❌ | ❌ |
| `content.delete` | ✅ | ✅ | ❌ | ❌ |
| `matches.view` | ✅ | ✅ | ❌ | ✅ |
| `matches.analytics` | ✅ | ❌ | ❌ | ✅ |
| `messenger.view` | ✅ | ✅ | ✅ | ❌ |
| `messenger.moderate` | ✅ | ✅ | ✅ | ❌ |
| `reports.view` | ✅ | ✅ | ✅ | ❌ |
| `reports.resolve` | ✅ | ✅ | ✅ | ❌ |
| `ai.view` | ✅ | ❌ | ❌ | ✅ |
| `ai.configure` | ✅ | ❌ | ❌ | ❌ |
| `monetization.view` | ✅ | ❌ | ❌ | ✅ |
| `monetization.manage` | ✅ | ❌ | ❌ | ❌ |
| `analytics.view` | ✅ | ❌ | ❌ | ✅ |
| `analytics.export` | ✅ | ❌ | ❌ | ✅ |
| `settings.view` | ✅ | ❌ | ❌ | ❌ |
| `settings.edit` | ✅ | ❌ | ❌ | ❌ |
| `audit.view` | ✅ | ❌ | ❌ | ❌ |
| `admin.manage` | ✅ | ❌ | ❌ | ❌ |

### 3.3 Backend: Модель RBAC

```python
# backend/app/models/admin.py

import enum
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, Text,
    ForeignKey, Enum as SQLEnum, JSON, Float, Index
)
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class AdminRole(str, enum.Enum):
    SUPERADMIN = "superadmin"
    MODERATOR = "moderator"
    SUPPORT = "support"
    ANALYST = "analyst"


class Permission(str, enum.Enum):
    # Dashboard
    DASHBOARD_VIEW = "dashboard.view"
    # Users
    USERS_VIEW = "users.view"
    USERS_EDIT = "users.edit"
    USERS_BAN = "users.ban"
    USERS_VERIFY = "users.verify"
    USERS_CHANGE_ROLE = "users.change_role"
    USERS_DELETE = "users.delete"
    # Content
    CONTENT_VIEW = "content.view"
    CONTENT_MODERATE = "content.moderate"
    CONTENT_DELETE = "content.delete"
    # Matches
    MATCHES_VIEW = "matches.view"
    MATCHES_ANALYTICS = "matches.analytics"
    # Messenger
    MESSENGER_VIEW = "messenger.view"
    MESSENGER_MODERATE = "messenger.moderate"
    # Reports
    REPORTS_VIEW = "reports.view"
    REPORTS_RESOLVE = "reports.resolve"
    # AI
    AI_VIEW = "ai.view"
    AI_CONFIGURE = "ai.configure"
    # Monetization
    MONETIZATION_VIEW = "monetization.view"
    MONETIZATION_MANAGE = "monetization.manage"
    # Analytics
    ANALYTICS_VIEW = "analytics.view"
    ANALYTICS_EXPORT = "analytics.export"
    # Settings
    SETTINGS_VIEW = "settings.view"
    SETTINGS_EDIT = "settings.edit"
    # Audit
    AUDIT_VIEW = "audit.view"
    # Admin management
    ADMIN_MANAGE = "admin.manage"


# Маппинг роль → пермишены
ROLE_PERMISSIONS: dict[AdminRole, list[Permission]] = {
    AdminRole.SUPERADMIN: list(Permission),  # Все пермишены
    AdminRole.MODERATOR: [
        Permission.DASHBOARD_VIEW,
        Permission.USERS_VIEW,
        Permission.USERS_BAN,
        Permission.USERS_VERIFY,
        Permission.CONTENT_VIEW,
        Permission.CONTENT_MODERATE,
        Permission.CONTENT_DELETE,
        Permission.MATCHES_VIEW,
        Permission.MESSENGER_VIEW,
        Permission.MESSENGER_MODERATE,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_RESOLVE,
    ],
    AdminRole.SUPPORT: [
        Permission.DASHBOARD_VIEW,
        Permission.USERS_VIEW,
        Permission.MESSENGER_VIEW,
        Permission.MESSENGER_MODERATE,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_RESOLVE,
    ],
    AdminRole.ANALYST: [
        Permission.DASHBOARD_VIEW,
        Permission.MATCHES_VIEW,
        Permission.MATCHES_ANALYTICS,
        Permission.AI_VIEW,
        Permission.MONETIZATION_VIEW,
        Permission.ANALYTICS_VIEW,
        Permission.ANALYTICS_EXPORT,
    ],
}


class AdminProfile(Base):
    """Расширенный профиль для админ-пользователей"""
    __tablename__ = "admin_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    admin_role = Column(SQLEnum(AdminRole), nullable=False)
    is_active = Column(Boolean, default=True)
    last_login_at = Column(DateTime, nullable=True)
    last_login_ip = Column(String(45), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], backref="admin_profile")
    creator = relationship("User", foreign_keys=[created_by])


class AuditLog(Base):
    """Лог всех действий админов"""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    admin_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String(100), nullable=False)  # e.g., "user.ban", "content.approve"
    resource_type = Column(String(50), nullable=False)  # e.g., "user", "vacancy", "resume"
    resource_id = Column(Integer, nullable=True)
    details = Column(JSON, nullable=True)  # Произвольные детали действия
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    admin_user = relationship("User", backref="audit_logs")

    __table_args__ = (
        Index("ix_audit_logs_action", "action"),
        Index("ix_audit_logs_resource", "resource_type", "resource_id"),
        Index("ix_audit_logs_admin_date", "admin_user_id", "created_at"),
    )
```

### 3.4 Backend: Dependency для проверки пермишенов

```python
# backend/app/api/v1/admin/deps.py

from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ....core.database import get_db
from ....api.deps import get_current_user
from ....models.user import User, UserRole
from ....models.admin import (
    AdminProfile, AdminRole, Permission,
    ROLE_PERMISSIONS, AuditLog
)


async def get_current_admin(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> tuple[User, AdminProfile]:
    """Базовая проверка — пользователь является админом"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    result = await db.execute(
        select(AdminProfile)
        .where(AdminProfile.user_id == current_user.id)
        .where(AdminProfile.is_active == True)
    )
    admin_profile = result.scalar_one_or_none()

    if admin_profile is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin profile not found or inactive"
        )

    return current_user, admin_profile


def require_permission(permission: Permission):
    """Фабрика dependency для проверки конкретного пермишена"""
    async def _check_permission(
        admin_data: tuple[User, AdminProfile] = Depends(get_current_admin),
    ) -> tuple[User, AdminProfile]:
        user, admin_profile = admin_data
        role_perms = ROLE_PERMISSIONS.get(admin_profile.admin_role, [])

        if permission not in role_perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission '{permission.value}' required"
            )

        return user, admin_profile

    return _check_permission


async def log_admin_action(
    db: AsyncSession,
    admin_user_id: int,
    action: str,
    resource_type: str,
    resource_id: int | None = None,
    details: dict | None = None,
    request: Request | None = None,
):
    """Записать действие админа в audit log"""
    ip_address = None
    user_agent = None
    if request:
        ip_address = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")

    log_entry = AuditLog(
        admin_user_id=admin_user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(log_entry)
    await db.commit()
    return log_entry
```

---

## 4. SQL-миграции

### 4.1 Основная миграция: таблицы админ-панели

```python
# backend/alembic/versions/003_admin_panel.py
"""Admin panel tables

Revision ID: 003_admin_panel
Revises: 002_add_user_city
Create Date: 2025-07-01
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

revision = "003_admin_panel"
down_revision = "002_add_user_city"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # ===== 1. Admin Profiles =====
    op.create_table(
        "admin_profiles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), unique=True, nullable=False),
        sa.Column("admin_role", sa.Enum("superadmin", "moderator", "support", "analyst",
                                        name="adminrole"), nullable=False),
        sa.Column("is_active", sa.Boolean(), default=True),
        sa.Column("last_login_at", sa.DateTime(), nullable=True),
        sa.Column("last_login_ip", sa.String(45), nullable=True),
        sa.Column("created_by", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(),
                  onupdate=sa.func.now()),
    )

    # ===== 2. Audit Logs =====
    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("admin_user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(50), nullable=False),
        sa.Column("resource_id", sa.Integer(), nullable=True),
        sa.Column("details", JSONB(), nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("user_agent", sa.String(500), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
    )
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])
    op.create_index("ix_audit_logs_resource", "audit_logs", ["resource_type", "resource_id"])
    op.create_index("ix_audit_logs_admin_date", "audit_logs", ["admin_user_id", "created_at"])
    op.create_index("ix_audit_logs_created_at", "audit_logs", ["created_at"])

    # ===== 3. Content Moderation =====
    # Добавляем статус модерации к resumes и vacancies
    op.add_column("resumes", sa.Column(
        "moderation_status",
        sa.Enum("pending", "approved", "rejected", "banned", name="moderationstatus"),
        server_default="pending",
        nullable=False,
    ))
    op.add_column("resumes", sa.Column("moderation_comment", sa.Text(), nullable=True))
    op.add_column("resumes", sa.Column("moderated_by", sa.Integer(),
                                        sa.ForeignKey("users.id"), nullable=True))
    op.add_column("resumes", sa.Column("moderated_at", sa.DateTime(), nullable=True))

    op.add_column("vacancies", sa.Column(
        "moderation_status",
        sa.Enum("pending", "approved", "rejected", "banned", name="moderationstatus",
                create_type=False),
        server_default="pending",
        nullable=False,
    ))
    op.add_column("vacancies", sa.Column("moderation_comment", sa.Text(), nullable=True))
    op.add_column("vacancies", sa.Column("moderated_by", sa.Integer(),
                                          sa.ForeignKey("users.id"), nullable=True))
    op.add_column("vacancies", sa.Column("moderated_at", sa.DateTime(), nullable=True))

    # ===== 4. Reports (жалобы) =====
    op.create_table(
        "reports",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("reporter_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("target_type", sa.String(50), nullable=False),  # user, vacancy, resume, message
        sa.Column("target_id", sa.Integer(), nullable=False),
        sa.Column("reason", sa.Enum("spam", "fraud", "inappropriate", "harassment",
                                    "fake", "other", name="reportreason"), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("status", sa.Enum("open", "in_progress", "resolved", "dismissed",
                                    name="reportstatus"), default="open", nullable=False),
        sa.Column("resolved_by", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("resolution_comment", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("resolved_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_reports_status", "reports", ["status"])
    op.create_index("ix_reports_target", "reports", ["target_type", "target_id"])

    # ===== 5. AI Request Logs =====
    op.create_table(
        "ai_request_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("request_type", sa.String(50), nullable=False),
            # resume_parse, vacancy_analyze, matching, chat, mock_interview
        sa.Column("model_name", sa.String(100), nullable=False),
        sa.Column("tokens_input", sa.Integer(), default=0),
        sa.Column("tokens_output", sa.Integer(), default=0),
        sa.Column("cost_rub", sa.Float(), default=0.0),
        sa.Column("latency_ms", sa.Integer(), nullable=True),
        sa.Column("status", sa.String(20), default="success"),  # success, error, timeout
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
    )
    op.create_index("ix_ai_request_logs_type", "ai_request_logs", ["request_type"])
    op.create_index("ix_ai_request_logs_date", "ai_request_logs", ["created_at"])
    op.create_index("ix_ai_request_logs_user", "ai_request_logs", ["user_id"])

    # ===== 6. Subscriptions =====
    op.create_table(
        "subscriptions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("plan", sa.Enum("free", "start", "business", "enterprise",
                                  "premium", "premium_plus", name="subscriptionplan"),
                  nullable=False),
        sa.Column("status", sa.Enum("active", "cancelled", "expired", "past_due",
                                    name="subscriptionstatus"), default="active", nullable=False),
        sa.Column("price_rub", sa.Float(), nullable=False),
        sa.Column("started_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("expires_at", sa.DateTime(), nullable=False),
        sa.Column("cancelled_at", sa.DateTime(), nullable=True),
        sa.Column("auto_renew", sa.Boolean(), default=True),
        sa.Column("payment_provider", sa.String(50), nullable=True),  # yookassa, cloudpayments
        sa.Column("external_id", sa.String(200), nullable=True),  # ID в платёжной системе
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(),
                  onupdate=sa.func.now()),
    )
    op.create_index("ix_subscriptions_user", "subscriptions", ["user_id"])
    op.create_index("ix_subscriptions_status", "subscriptions", ["status"])

    # ===== 7. Payments =====
    op.create_table(
        "payments",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("subscription_id", sa.Integer(), sa.ForeignKey("subscriptions.id"),
                  nullable=True),
        sa.Column("amount_rub", sa.Float(), nullable=False),
        sa.Column("currency", sa.String(3), default="RUB"),
        sa.Column("payment_type", sa.Enum("subscription", "boost", "super_like",
                                          "ai_feature", "one_time", name="paymenttype"),
                  nullable=False),
        sa.Column("status", sa.Enum("pending", "completed", "failed", "refunded",
                                    name="paymentstatus"), default="pending", nullable=False),
        sa.Column("payment_provider", sa.String(50), nullable=True),
        sa.Column("external_id", sa.String(200), nullable=True),
        sa.Column("metadata", JSONB(), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("completed_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_payments_user", "payments", ["user_id"])
    op.create_index("ix_payments_status", "payments", ["status"])
    op.create_index("ix_payments_date", "payments", ["created_at"])

    # ===== 8. Platform Settings =====
    op.create_table(
        "platform_settings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("key", sa.String(100), unique=True, nullable=False),
        sa.Column("value", JSONB(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("category", sa.String(50), nullable=False),
            # general, limits, ai, monetization, moderation
        sa.Column("is_public", sa.Boolean(), default=False),  # Доступна ли через публичный API
        sa.Column("updated_by", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(),
                  onupdate=sa.func.now()),
    )

    # ===== 9. Feature Flags =====
    op.create_table(
        "feature_flags",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), unique=True, nullable=False),
        sa.Column("is_enabled", sa.Boolean(), default=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("rollout_percentage", sa.Integer(), default=100),
            # 0-100, для постепенного раскатывания
        sa.Column("conditions", JSONB(), nullable=True),
            # e.g., {"roles": ["worker"], "cities": ["Москва"]}
        sa.Column("updated_by", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(),
                  onupdate=sa.func.now()),
    )

    # ===== 10. Ban/блокировка пользователей =====
    op.add_column("users", sa.Column("is_banned", sa.Boolean(), server_default="false"))
    op.add_column("users", sa.Column("ban_reason", sa.Text(), nullable=True))
    op.add_column("users", sa.Column("banned_at", sa.DateTime(), nullable=True))
    op.add_column("users", sa.Column("banned_by", sa.Integer(),
                                      sa.ForeignKey("users.id"), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "banned_by")
    op.drop_column("users", "banned_at")
    op.drop_column("users", "ban_reason")
    op.drop_column("users", "is_banned")

    op.drop_table("feature_flags")
    op.drop_table("platform_settings")
    op.drop_table("payments")
    op.drop_table("subscriptions")
    op.drop_table("ai_request_logs")
    op.drop_table("reports")

    op.drop_column("vacancies", "moderated_at")
    op.drop_column("vacancies", "moderated_by")
    op.drop_column("vacancies", "moderation_comment")
    op.drop_column("vacancies", "moderation_status")

    op.drop_column("resumes", "moderated_at")
    op.drop_column("resumes", "moderated_by")
    op.drop_column("resumes", "moderation_comment")
    op.drop_column("resumes", "moderation_status")

    op.drop_table("audit_logs")
    op.drop_table("admin_profiles")

    # Drop enums
    sa.Enum(name="adminrole").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="moderationstatus").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="reportreason").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="reportstatus").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="subscriptionplan").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="subscriptionstatus").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="paymenttype").drop(op.get_bind(), checkfirst=True)
    sa.Enum(name="paymentstatus").drop(op.get_bind(), checkfirst=True)
```

### 4.2 Seed-миграция: создание superadmin

```python
# backend/alembic/versions/004_seed_superadmin.py
"""Seed superadmin user

Revision ID: 004_seed_superadmin
Revises: 003_admin_panel
Create Date: 2025-07-01
"""
from alembic import op
import sqlalchemy as sa
from passlib.context import CryptContext

revision = "004_seed_superadmin"
down_revision = "003_admin_panel"
branch_labels = None
depends_on = None

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def upgrade() -> None:
    # Создаём superadmin пользователя
    users_table = sa.table(
        "users",
        sa.column("id", sa.Integer),
        sa.column("email", sa.String),
        sa.column("hashed_password", sa.String),
        sa.column("first_name", sa.String),
        sa.column("last_name", sa.String),
        sa.column("role", sa.String),
        sa.column("is_active", sa.Boolean),
        sa.column("is_verified", sa.Boolean),
    )

    admin_profiles_table = sa.table(
        "admin_profiles",
        sa.column("id", sa.Integer),
        sa.column("user_id", sa.Integer),
        sa.column("admin_role", sa.String),
        sa.column("is_active", sa.Boolean),
    )

    # Вставляем superadmin
    op.execute(
        users_table.insert().values(
            email="superadmin@delaem.ru",
            hashed_password=pwd_context.hash("Super123"),
            first_name="Super",
            last_name="Admin",
            role="admin",
            is_active=True,
            is_verified=True,
        )
    )

    # Получаем ID вставленного пользователя и создаём admin_profile
    # Используем raw SQL для надёжности
    op.execute(
        sa.text("""
            INSERT INTO admin_profiles (user_id, admin_role, is_active)
            SELECT id, 'superadmin', true
            FROM users
            WHERE email = 'superadmin@delaem.ru'
        """)
    )

    # Начальные настройки платформы
    settings = [
        ("max_swipes_per_day_free", '30', "Лимит свайпов/день (бесплатно)", "limits"),
        ("max_swipes_per_day_premium", '999', "Лимит свайпов/день (premium)", "limits"),
        ("max_ai_requests_per_day_free", '3', "Лимит AI-запросов/день (бесплатно)", "limits"),
        ("max_ai_requests_per_day_premium", '20', "Лимит AI-запросов/день (premium)", "limits"),
        ("max_vacancies_free", '1', "Макс. вакансий (бесплатно)", "limits"),
        ("max_vacancies_start", '5', "Макс. вакансий (Start)", "limits"),
        ("max_vacancies_business", '20', "Макс. вакансий (Business)", "limits"),
        ("moderation_enabled", 'true', "Включена ли модерация контента", "moderation"),
        ("auto_approve_verified", 'false', "Авто-одобрение от верифицированных", "moderation"),
        ("ai_model_default", '"gigachat"', "AI модель по умолчанию", "ai"),
        ("ai_cost_per_1k_tokens", '0.5', "Стоимость за 1K токенов (₽)", "ai"),
        ("platform_maintenance", 'false', "Режим обслуживания", "general"),
        ("registration_enabled", 'true', "Регистрация открыта", "general"),
    ]

    for key, value, desc, category in settings:
        op.execute(
            sa.text("""
                INSERT INTO platform_settings (key, value, description, category, is_public)
                VALUES (:key, :value::jsonb, :desc, :category, false)
            """),
            {"key": key, "value": value, "desc": desc, "category": category},
        )

    # Начальные feature flags
    flags = [
        ("ai_matching", True, "AI-мэтчинг кандидатов и вакансий"),
        ("ai_chat", True, "AI-чат для соискателей"),
        ("mock_interview", False, "Mock-интервью с AI"),
        ("premium_subscriptions", False, "Платные подписки"),
        ("vacancy_boost", False, "Продвижение вакансий"),
        ("super_like", False, "Super Like"),
        ("resume_parsing", True, "AI-парсинг резюме"),
        ("salary_benchmark", False, "Бенчмарк зарплат"),
    ]

    for name, enabled, desc in flags:
        op.execute(
            sa.text("""
                INSERT INTO feature_flags (name, is_enabled, description, rollout_percentage)
                VALUES (:name, :enabled, :desc, 100)
            """),
            {"name": name, "enabled": enabled, "desc": desc},
        )


def downgrade() -> None:
    op.execute(sa.text("DELETE FROM feature_flags"))
    op.execute(sa.text("DELETE FROM platform_settings"))
    op.execute(sa.text("""
        DELETE FROM admin_profiles
        WHERE user_id IN (SELECT id FROM users WHERE email = 'superadmin@delaem.ru')
    """))
    op.execute(sa.text("DELETE FROM users WHERE email = 'superadmin@delaem.ru'"))
```

---

## 5. Backend: Общая инфраструктура

### 5.1 Обновление модели User

```python
# Добавить в backend/app/models/user.py

# Новые поля в класс User:
    is_banned = Column(Boolean, default=False)
    ban_reason = Column(Text, nullable=True)
    banned_at = Column(DateTime, nullable=True)
    banned_by = Column(Integer, ForeignKey("users.id"), nullable=True)
```

### 5.2 Обновление моделей Resume и Vacancy

```python
# Добавить в backend/app/models/resume.py — класс Resume:

class ModerationStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    BANNED = "banned"

# В класс Resume добавить:
    moderation_status = Column(
        SQLEnum(ModerationStatus), default=ModerationStatus.PENDING
    )
    moderation_comment = Column(Text, nullable=True)
    moderated_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    moderated_at = Column(DateTime, nullable=True)


# Аналогично в backend/app/models/vacancy.py — класс Vacancy:
    moderation_status = Column(
        SQLEnum(ModerationStatus), default=ModerationStatus.PENDING
    )
    moderation_comment = Column(Text, nullable=True)
    moderated_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    moderated_at = Column(DateTime, nullable=True)
```

### 5.3 Модели для новых таблиц

```python
# backend/app/models/report.py

import enum
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, ForeignKey,
    Enum as SQLEnum, Index
)
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class ReportReason(str, enum.Enum):
    SPAM = "spam"
    FRAUD = "fraud"
    INAPPROPRIATE = "inappropriate"
    HARASSMENT = "harassment"
    FAKE = "fake"
    OTHER = "other"


class ReportStatus(str, enum.Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    target_type = Column(String(50), nullable=False)
    target_id = Column(Integer, nullable=False)
    reason = Column(SQLEnum(ReportReason), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(SQLEnum(ReportStatus), default=ReportStatus.OPEN)
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolution_comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    reporter = relationship("User", foreign_keys=[reporter_id])
    resolver = relationship("User", foreign_keys=[resolved_by])

    __table_args__ = (
        Index("ix_reports_status", "status"),
        Index("ix_reports_target", "target_type", "target_id"),
    )
```

```python
# backend/app/models/ai_log.py

from sqlalchemy import (
    Column, Integer, String, Float, Text, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class AIRequestLog(Base):
    __tablename__ = "ai_request_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    request_type = Column(String(50), nullable=False)
    model_name = Column(String(100), nullable=False)
    tokens_input = Column(Integer, default=0)
    tokens_output = Column(Integer, default=0)
    cost_rub = Column(Float, default=0.0)
    latency_ms = Column(Integer, nullable=True)
    status = Column(String(20), default="success")
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

    __table_args__ = (
        Index("ix_ai_request_logs_type", "request_type"),
        Index("ix_ai_request_logs_date", "created_at"),
    )
```

```python
# backend/app/models/subscription.py

import enum
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey,
    Enum as SQLEnum, Index
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class SubscriptionPlan(str, enum.Enum):
    FREE = "free"
    START = "start"
    BUSINESS = "business"
    ENTERPRISE = "enterprise"
    PREMIUM = "premium"            # Для соискателей
    PREMIUM_PLUS = "premium_plus"  # Для соискателей


class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    EXPIRED = "expired"
    PAST_DUE = "past_due"


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    plan = Column(SQLEnum(SubscriptionPlan), nullable=False)
    status = Column(SQLEnum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE)
    price_rub = Column(Float, nullable=False)
    started_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False)
    cancelled_at = Column(DateTime, nullable=True)
    auto_renew = Column(Boolean, default=True)
    payment_provider = Column(String(50), nullable=True)
    external_id = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User")
    payments = relationship("Payment", back_populates="subscription")

    __table_args__ = (
        Index("ix_subscriptions_user", "user_id"),
        Index("ix_subscriptions_status", "status"),
    )


class PaymentType(str, enum.Enum):
    SUBSCRIPTION = "subscription"
    BOOST = "boost"
    SUPER_LIKE = "super_like"
    AI_FEATURE = "ai_feature"
    ONE_TIME = "one_time"


class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id"), nullable=True)
    amount_rub = Column(Float, nullable=False)
    currency = Column(String(3), default="RUB")
    payment_type = Column(SQLEnum(PaymentType), nullable=False)
    status = Column(SQLEnum(PaymentStatus), default=PaymentStatus.PENDING)
    payment_provider = Column(String(50), nullable=True)
    external_id = Column(String(200), nullable=True)
    metadata = Column(JSONB, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User")
    subscription = relationship("Subscription", back_populates="payments")

    __table_args__ = (
        Index("ix_payments_user", "user_id"),
        Index("ix_payments_status", "status"),
        Index("ix_payments_date", "created_at"),
    )
```

```python
# backend/app/models/settings.py

from sqlalchemy import (
    Column, Integer, String, Boolean, Text, DateTime, ForeignKey
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class PlatformSetting(Base):
    __tablename__ = "platform_settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False, index=True)
    value = Column(JSONB, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=False)
    is_public = Column(Boolean, default=False)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    updater = relationship("User")


class FeatureFlag(Base):
    __tablename__ = "feature_flags"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    is_enabled = Column(Boolean, default=False)
    description = Column(Text, nullable=True)
    rollout_percentage = Column(Integer, default=100)
    conditions = Column(JSONB, nullable=True)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    updater = relationship("User")
```

### 5.4 Rate Limiting Middleware (Redis)

```python
# backend/app/middleware/rate_limit.py

import time
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
import redis.asyncio as redis

# Конфигурация
ADMIN_RATE_LIMIT = 100        # запросов
ADMIN_RATE_WINDOW = 60        # секунд (= 100 req/min)
GENERAL_RATE_LIMIT = 300      # запросов
GENERAL_RATE_WINDOW = 60      # секунд


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, redis_url: str = "redis://localhost:6379"):
        super().__init__(app)
        self.redis = redis.from_url(redis_url, decode_responses=True)

    async def dispatch(self, request: Request, call_next):
        # Определяем ключ (IP + путь)
        client_ip = request.client.host if request.client else "unknown"
        path = request.url.path

        # Разные лимиты для admin-эндпоинтов
        if path.startswith("/api/v1/admin"):
            limit = ADMIN_RATE_LIMIT
            window = ADMIN_RATE_WINDOW
            key = f"rate_limit:admin:{client_ip}"
        else:
            limit = GENERAL_RATE_LIMIT
            window = GENERAL_RATE_WINDOW
            key = f"rate_limit:general:{client_ip}"

        try:
            # Sliding window counter
            pipe = self.redis.pipeline()
            now = time.time()
            window_start = now - window

            pipe.zremrangebyscore(key, 0, window_start)
            pipe.zadd(key, {str(now): now})
            pipe.zcard(key)
            pipe.expire(key, window)

            results = await pipe.execute()
            request_count = results[2]

            if request_count > limit:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded. Max {limit} requests per {window}s",
                    headers={
                        "Retry-After": str(window),
                        "X-RateLimit-Limit": str(limit),
                        "X-RateLimit-Remaining": "0",
                    },
                )

            response = await call_next(request)
            response.headers["X-RateLimit-Limit"] = str(limit)
            response.headers["X-RateLimit-Remaining"] = str(max(0, limit - request_count))
            return response

        except redis.ConnectionError:
            # Если Redis недоступен — пропускаем (fail-open)
            return await call_next(request)
```

### 5.5 Audit Middleware (авто-логирование мутаций)

```python
# backend/app/middleware/audit.py

import json
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from ..core.database import async_session_maker
from ..models.admin import AuditLog
from ..core.security import decode_token


class AuditMiddleware(BaseHTTPMiddleware):
    """Автоматическое логирование всех мутаций на admin-эндпоинтах"""

    MUTATION_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next) -> Response:
        path = request.url.path

        # Логируем только admin-эндпоинты и только мутации
        if not path.startswith("/api/v1/admin") or request.method not in self.MUTATION_METHODS:
            return await call_next(request)

        # Пытаемся достать user_id из токена
        admin_user_id = None
        auth_header = request.headers.get("authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1]
            payload = decode_token(token)
            if payload:
                admin_user_id = payload.get("sub")

        # Выполняем запрос
        response = await call_next(request)

        # Логируем после успешного выполнения
        if admin_user_id and response.status_code < 400:
            try:
                # Определяем action из пути
                path_parts = path.replace("/api/v1/admin/", "").split("/")
                resource_type = path_parts[0] if path_parts else "unknown"
                resource_id = None
                if len(path_parts) > 1 and path_parts[1].isdigit():
                    resource_id = int(path_parts[1])

                action_map = {
                    "POST": "create",
                    "PUT": "update",
                    "PATCH": "update",
                    "DELETE": "delete",
                }
                action = f"{resource_type}.{action_map.get(request.method, 'unknown')}"

                async with async_session_maker() as session:
                    log_entry = AuditLog(
                        admin_user_id=int(admin_user_id),
                        action=action,
                        resource_type=resource_type,
                        resource_id=resource_id,
                        details={
                            "method": request.method,
                            "path": path,
                            "status_code": response.status_code,
                            "query_params": dict(request.query_params),
                        },
                        ip_address=request.client.host if request.client else None,
                        user_agent=request.headers.get("user-agent"),
                    )
                    session.add(log_entry)
                    await session.commit()
            except Exception:
                pass  # Не падаем из-за логирования

        return response
```

### 5.6 Admin Router — точка входа

```python
# backend/app/api/v1/admin/__init__.py
# (пустой файл)
```

```python
# backend/app/api/v1/admin/router.py

from fastapi import APIRouter
from .endpoints import (
    dashboard,
    users,
    moderation,
    matches,
    messenger,
    ai_monitor,
    monetization,
    analytics,
    settings,
    audit,
)

admin_router = APIRouter(prefix="/admin", tags=["admin"])

admin_router.include_router(dashboard.router, prefix="/dashboard", tags=["admin-dashboard"])
admin_router.include_router(users.router, prefix="/users", tags=["admin-users"])
admin_router.include_router(moderation.router, prefix="/moderation", tags=["admin-moderation"])
admin_router.include_router(matches.router, prefix="/matches", tags=["admin-matches"])
admin_router.include_router(messenger.router, prefix="/messenger", tags=["admin-messenger"])
admin_router.include_router(ai_monitor.router, prefix="/ai", tags=["admin-ai"])
admin_router.include_router(monetization.router, prefix="/monetization", tags=["admin-monetization"])
admin_router.include_router(analytics.router, prefix="/analytics", tags=["admin-analytics"])
admin_router.include_router(settings.router, prefix="/settings", tags=["admin-settings"])
admin_router.include_router(audit.router, prefix="/audit", tags=["admin-audit"])
```

### 5.7 Обновление главного роутера

```python
# backend/app/api/v1/router.py — обновить:

from fastapi import APIRouter
from .endpoints import auth, users, resumes, vacancies, matches, messages, swipe
from .admin.router import admin_router

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(resumes.router)
api_router.include_router(vacancies.router)
api_router.include_router(matches.router)
api_router.include_router(messages.router)
api_router.include_router(swipe.router)

# Admin panel
api_router.include_router(admin_router)
```

### 5.8 Обновление main.py

```python
# backend/app/main.py — обновить:

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .core.config import settings
from .core.database import init_db
from .api.v1.router import api_router
from .middleware.rate_limit import RateLimitMiddleware
from .middleware.audit import AuditMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Delaem - Платформа для поиска работы и сотрудников",
    lifespan=lifespan,
)

# Middleware (порядок важен — последний добавленный = первый выполненный)
app.add_middleware(AuditMiddleware)
app.add_middleware(
    RateLimitMiddleware,
    redis_url=getattr(settings, "REDIS_URL", "redis://localhost:6379"),
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(api_router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
```

### 5.9 Admin Schemas

```python
# backend/app/schemas/admin.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


# ===== Admin Profile =====
class AdminRoleEnum(str, Enum):
    SUPERADMIN = "superadmin"
    MODERATOR = "moderator"
    SUPPORT = "support"
    ANALYST = "analyst"


class AdminProfileResponse(BaseModel):
    id: int
    user_id: int
    admin_role: AdminRoleEnum
    is_active: bool
    last_login_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AdminProfileCreate(BaseModel):
    user_id: int
    admin_role: AdminRoleEnum


# ===== Dashboard =====
class DashboardMetrics(BaseModel):
    total_users: int
    active_users_today: int
    new_users_today: int
    new_users_week: int
    total_resumes: int
    total_vacancies: int
    active_vacancies: int
    total_matches: int
    matches_today: int
    pending_moderation: int
    open_reports: int
    total_conversations: int
    messages_today: int


class DashboardChart(BaseModel):
    labels: list[str]
    datasets: list[dict]


# ===== User Management =====
class AdminUserListItem(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    role: str
    is_active: bool
    is_verified: bool
    is_banned: bool
    created_at: datetime
    has_resume: bool
    vacancies_count: int
    matches_count: int

    class Config:
        from_attributes = True


class UserBanRequest(BaseModel):
    reason: str


class UserRoleChangeRequest(BaseModel):
    role: str  # worker, employer, admin
    admin_role: Optional[AdminRoleEnum] = None  # если role == admin


class UserVerifyRequest(BaseModel):
    is_verified: bool


# ===== Moderation =====
class ModerationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    BANNED = "banned"


class ModerationAction(BaseModel):
    status: ModerationStatus
    comment: Optional[str] = None


class ModerationQueueItem(BaseModel):
    id: int
    type: str  # resume, vacancy
    title: str
    user_id: int
    user_name: str
    moderation_status: str
    created_at: datetime

    class Config:
        from_attributes = True


# ===== Reports =====
class ReportResponse(BaseModel):
    id: int
    reporter_id: int
    reporter_name: str
    target_type: str
    target_id: int
    reason: str
    description: Optional[str] = None
    status: str
    resolved_by: Optional[int] = None
    resolution_comment: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ReportResolveRequest(BaseModel):
    status: str  # resolved, dismissed
    comment: Optional[str] = None


# ===== AI Monitor =====
class AIStats(BaseModel):
    total_requests: int
    total_cost_rub: float
    avg_latency_ms: float
    error_rate: float
    requests_by_type: dict[str, int]
    cost_by_type: dict[str, float]
    daily_requests: list[dict]
    daily_cost: list[dict]


# ===== Monetization =====
class RevenueStats(BaseModel):
    total_revenue_rub: float
    revenue_today: float
    revenue_this_month: float
    active_subscriptions: int
    mrr: float
    arpu: float
    churn_rate: float
    revenue_by_type: dict[str, float]
    revenue_daily: list[dict]


class SubscriptionListItem(BaseModel):
    id: int
    user_id: int
    user_email: str
    user_name: str
    plan: str
    status: str
    price_rub: float
    started_at: datetime
    expires_at: datetime

    class Config:
        from_attributes = True


# ===== Analytics =====
class AnalyticsOverview(BaseModel):
    dau: int
    mau: int
    wau: int
    dau_mau_ratio: float  # stickiness
    retention_d1: float
    retention_d7: float
    retention_d30: float
    avg_session_duration_min: float
    swipes_per_user_avg: float
    match_rate: float
    conversion_funnel: dict  # registration → resume → swipe → match → chat


class CohortData(BaseModel):
    cohort_date: str
    size: int
    retention: list[float]  # [d1, d7, d14, d30, d60, d90]


# ===== Settings =====
class PlatformSettingResponse(BaseModel):
    id: int
    key: str
    value: object
    description: Optional[str] = None
    category: str
    updated_at: datetime

    class Config:
        from_attributes = True


class PlatformSettingUpdate(BaseModel):
    value: object


class FeatureFlagResponse(BaseModel):
    id: int
    name: str
    is_enabled: bool
    description: Optional[str] = None
    rollout_percentage: int
    conditions: Optional[dict] = None
    updated_at: datetime

    class Config:
        from_attributes = True


class FeatureFlagUpdate(BaseModel):
    is_enabled: Optional[bool] = None
    rollout_percentage: Optional[int] = None
    conditions: Optional[dict] = None


# ===== Audit =====
class AuditLogResponse(BaseModel):
    id: int
    admin_user_id: int
    admin_name: str
    admin_role: str
    action: str
    resource_type: str
    resource_id: Optional[int] = None
    details: Optional[dict] = None
    ip_address: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ===== Пагинация =====
class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    per_page: int
    pages: int
```

---

## 6. Frontend: Общая инфраструктура

### 6.1 Типы для админки

```typescript
// frontend/src/admin/types.ts

// Роли админки
export type AdminRole = 'superadmin' | 'moderator' | 'support' | 'analyst'

// Профиль админа
export interface AdminProfile {
  id: number
  user_id: number
  admin_role: AdminRole
  is_active: boolean
  last_login_at?: string
  created_at: string
}

// Дашборд
export interface DashboardMetrics {
  total_users: number
  active_users_today: number
  new_users_today: number
  new_users_week: number
  total_resumes: number
  total_vacancies: number
  active_vacancies: number
  total_matches: number
  matches_today: number
  pending_moderation: number
  open_reports: number
  total_conversations: number
  messages_today: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    color?: string
  }[]
}

// Управление пользователями
export interface AdminUserListItem {
  id: number
  email: string
  first_name: string
  last_name: string
  role: string
  is_active: boolean
  is_verified: boolean
  is_banned: boolean
  created_at: string
  has_resume: boolean
  vacancies_count: number
  matches_count: number
}

// Модерация
export type ModerationStatus = 'pending' | 'approved' | 'rejected' | 'banned'

export interface ModerationQueueItem {
  id: number
  type: 'resume' | 'vacancy'
  title: string
  user_id: number
  user_name: string
  moderation_status: ModerationStatus
  created_at: string
}

// Жалобы
export type ReportReason = 'spam' | 'fraud' | 'inappropriate' | 'harassment' | 'fake' | 'other'
export type ReportStatus = 'open' | 'in_progress' | 'resolved' | 'dismissed'

export interface ReportItem {
  id: number
  reporter_id: number
  reporter_name: string
  target_type: string
  target_id: number
  reason: ReportReason
  description?: string
  status: ReportStatus
  resolved_by?: number
  resolution_comment?: string
  created_at: string
  resolved_at?: string
}

// AI
export interface AIStats {
  total_requests: number
  total_cost_rub: number
  avg_latency_ms: number
  error_rate: number
  requests_by_type: Record<string, number>
  cost_by_type: Record<string, number>
  daily_requests: { date: string; count: number }[]
  daily_cost: { date: string; cost: number }[]
}

// Монетизация
export interface RevenueStats {
  total_revenue_rub: number
  revenue_today: number
  revenue_this_month: number
  active_subscriptions: number
  mrr: number
  arpu: number
  churn_rate: number
  revenue_by_type: Record<string, number>
  revenue_daily: { date: string; revenue: number }[]
}

export interface SubscriptionItem {
  id: number
  user_id: number
  user_email: string
  user_name: string
  plan: string
  status: string
  price_rub: number
  started_at: string
  expires_at: string
}

// Аналитика
export interface AnalyticsOverview {
  dau: number
  mau: number
  wau: number
  dau_mau_ratio: number
  retention_d1: number
  retention_d7: number
  retention_d30: number
  avg_session_duration_min: number
  swipes_per_user_avg: number
  match_rate: number
  conversion_funnel: Record<string, number>
}

export interface CohortData {
  cohort_date: string
  size: number
  retention: number[]
}

// Настройки
export interface PlatformSetting {
  id: number
  key: string
  value: any
  description?: string
  category: string
  updated_at: string
}

export interface FeatureFlag {
  id: number
  name: string
  is_enabled: boolean
  description?: string
  rollout_percentage: number
  conditions?: Record<string, any>
  updated_at: string
}

// Audit
export interface AuditLogItem {
  id: number
  admin_user_id: number
  admin_name: string
  admin_role: string
  action: string
  resource_type: string
  resource_id?: number
  details?: Record<string, any>
  ip_address?: string
  created_at: string
}

// Пагинация
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  per_page: number
  pages: number
}

// Пермишены (для фронта)
export const ADMIN_PERMISSIONS: Record<AdminRole, string[]> = {
  superadmin: ['*'],
  moderator: [
    'dashboard.view', 'users.view', 'users.ban', 'users.verify',
    'content.view', 'content.moderate', 'content.delete',
    'matches.view', 'messenger.view', 'messenger.moderate',
    'reports.view', 'reports.resolve',
  ],
  support: [
    'dashboard.view', 'users.view',
    'messenger.view', 'messenger.moderate',
    'reports.view', 'reports.resolve',
  ],
  analyst: [
    'dashboard.view', 'matches.view', 'matches.analytics',
    'ai.view', 'monetization.view',
    'analytics.view', 'analytics.export',
  ],
}
```

### 6.2 Admin API Service

```typescript
// frontend/src/admin/api.ts

import api from '../services/api'
import type {
  DashboardMetrics, ChartData, AdminUserListItem,
  ModerationQueueItem, ReportItem, AIStats,
  RevenueStats, SubscriptionItem, AnalyticsOverview,
  CohortData, PlatformSetting, FeatureFlag,
  AuditLogItem, PaginatedResponse, AdminProfile,
} from './types'

const ADMIN_BASE = '/admin'

// Dashboard
export const adminDashboardApi = {
  getMetrics: () =>
    api.get<DashboardMetrics>(`${ADMIN_BASE}/dashboard/metrics`),

  getChart: (type: string, period: string) =>
    api.get<ChartData>(`${ADMIN_BASE}/dashboard/chart`, {
      params: { type, period },
    }),
}

// Users
export const adminUsersApi = {
  list: (params: { page?: number; per_page?: number; search?: string; role?: string; status?: string }) =>
    api.get<PaginatedResponse<AdminUserListItem>>(`${ADMIN_BASE}/users`, { params }),

  get: (id: number) =>
    api.get(`${ADMIN_BASE}/users/${id}`),

  ban: (id: number, reason: string) =>
    api.post(`${ADMIN_BASE}/users/${id}/ban`, { reason }),

  unban: (id: number) =>
    api.post(`${ADMIN_BASE}/users/${id}/unban`),

  verify: (id: number, is_verified: boolean) =>
    api.post(`${ADMIN_BASE}/users/${id}/verify`, { is_verified }),

  changeRole: (id: number, role: string, admin_role?: string) =>
    api.post(`${ADMIN_BASE}/users/${id}/role`, { role, admin_role }),

  delete: (id: number) =>
    api.delete(`${ADMIN_BASE}/users/${id}`),
}

// Moderation
export const adminModerationApi = {
  queue: (params: { type?: string; status?: string; page?: number; per_page?: number }) =>
    api.get<PaginatedResponse<ModerationQueueItem>>(`${ADMIN_BASE}/moderation/queue`, { params }),

  getItem: (type: string, id: number) =>
    api.get(`${ADMIN_BASE}/moderation/${type}/${id}`),

  approve: (type: string, id: number, comment?: string) =>
    api.post(`${ADMIN_BASE}/moderation/${type}/${id}/approve`, { comment }),

  reject: (type: string, id: number, comment: string) =>
    api.post(`${ADMIN_BASE}/moderation/${type}/${id}/reject`, { comment }),

  ban: (type: string, id: number, comment: string) =>
    api.post(`${ADMIN_BASE}/moderation/${type}/${id}/ban`, { comment }),
}

// Reports
export const adminReportsApi = {
  list: (params: { status?: string; page?: number; per_page?: number }) =>
    api.get<PaginatedResponse<ReportItem>>(`${ADMIN_BASE}/messenger/reports`, { params }),

  resolve: (id: number, status: string, comment?: string) =>
    api.post(`${ADMIN_BASE}/messenger/reports/${id}/resolve`, { status, comment }),
}

// Matches
export const adminMatchesApi = {
  stats: (period: string) =>
    api.get(`${ADMIN_BASE}/matches/stats`, { params: { period } }),

  funnel: (period: string) =>
    api.get(`${ADMIN_BASE}/matches/funnel`, { params: { period } }),

  list: (params: { page?: number; per_page?: number; status?: string }) =>
    api.get(`${ADMIN_BASE}/matches`, { params }),
}

// AI
export const adminAIApi = {
  stats: (period: string) =>
    api.get<AIStats>(`${ADMIN_BASE}/ai/stats`, { params: { period } }),

  logs: (params: { page?: number; per_page?: number; type?: string; status?: string }) =>
    api.get(`${ADMIN_BASE}/ai/logs`, { params }),
}

// Monetization
export const adminMonetizationApi = {
  revenue: (period: string) =>
    api.get<RevenueStats>(`${ADMIN_BASE}/monetization/revenue`, { params: { period } }),

  subscriptions: (params: { page?: number; per_page?: number; plan?: string; status?: string }) =>
    api.get<PaginatedResponse<SubscriptionItem>>(`${ADMIN_BASE}/monetization/subscriptions`, { params }),

  payments: (params: { page?: number; per_page?: number; type?: string; status?: string }) =>
    api.get(`${ADMIN_BASE}/monetization/payments`, { params }),
}

// Analytics
export const adminAnalyticsApi = {
  overview: (period: string) =>
    api.get<AnalyticsOverview>(`${ADMIN_BASE}/analytics/overview`, { params: { period } }),

  cohorts: (params: { start_date: string; end_date: string }) =>
    api.get<CohortData[]>(`${ADMIN_BASE}/analytics/cohorts`, { params }),

  export: (type: string, period: string) =>
    api.get(`${ADMIN_BASE}/analytics/export`, {
      params: { type, period },
      responseType: 'blob',
    }),
}

// Settings
export const adminSettingsApi = {
  list: (category?: string) =>
    api.get<PlatformSetting[]>(`${ADMIN_BASE}/settings`, {
      params: category ? { category } : undefined,
    }),

  update: (key: string, value: any) =>
    api.put(`${ADMIN_BASE}/settings/${key}`, { value }),

  flags: () =>
    api.get<FeatureFlag[]>(`${ADMIN_BASE}/settings/flags`),

  updateFlag: (id: number, data: Partial<FeatureFlag>) =>
    api.put(`${ADMIN_BASE}/settings/flags/${id}`, data),
}

// Audit
export const adminAuditApi = {
  logs: (params: {
    page?: number; per_page?: number;
    admin_id?: number; action?: string;
    resource_type?: string; date_from?: string; date_to?: string
  }) =>
    api.get<PaginatedResponse<AuditLogItem>>(`${ADMIN_BASE}/audit/logs`, { params }),

  export: (params: { date_from: string; date_to: string }) =>
    api.get(`${ADMIN_BASE}/audit/export`, {
      params,
      responseType: 'blob',
    }),
}
```

### 6.3 Admin Guard (Route Protection)

```typescript
// frontend/src/admin/components/AdminGuard.tsx

import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { ADMIN_PERMISSIONS } from '../types'
import type { AdminRole } from '../types'

interface AdminGuardProps {
  requiredPermission?: string
}

export default function AdminGuard({ requiredPermission }: AdminGuardProps) {
  const { user, isAuthenticated } = useAuthStore()

  // Не авторизован
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // Не админ
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  // Проверка пермишена (если указан)
  if (requiredPermission && user.admin_role) {
    const adminRole = user.admin_role as AdminRole
    const permissions = ADMIN_PERMISSIONS[adminRole]

    if (!permissions.includes('*') && !permissions.includes(requiredPermission)) {
      return <Navigate to="/admin" replace />
    }
  }

  return <Outlet />
}
```

### 6.4 Admin Layout

```typescript
// frontend/src/admin/components/AdminLayout.tsx

import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { ADMIN_PERMISSIONS } from '../types'
import type { AdminRole } from '../types'
import {
  LayoutDashboard, Users, Shield, Handshake,
  MessageSquare, Bot, CreditCard, BarChart3,
  Settings, FileText, LogOut, ChevronDown,
} from 'lucide-react'
import { useState } from 'react'

const NAV_ITEMS = [
  { path: '/admin', icon: LayoutDashboard, label: 'Дашборд', permission: 'dashboard.view' },
  { path: '/admin/users', icon: Users, label: 'Пользователи', permission: 'users.view' },
  { path: '/admin/moderation', icon: Shield, label: 'Модерация', permission: 'content.view' },
  { path: '/admin/matches', icon: Handshake, label: 'Мэтчи', permission: 'matches.view' },
  { path: '/admin/messenger', icon: MessageSquare, label: 'Мессенджер', permission: 'messenger.view' },
  { path: '/admin/ai', icon: Bot, label: 'AI-модуль', permission: 'ai.view' },
  { path: '/admin/monetization', icon: CreditCard, label: 'Монетизация', permission: 'monetization.view' },
  { path: '/admin/analytics', icon: BarChart3, label: 'Аналитика', permission: 'analytics.view' },
  { path: '/admin/settings', icon: Settings, label: 'Настройки', permission: 'settings.view' },
  { path: '/admin/audit', icon: FileText, label: 'Аудит', permission: 'audit.view' },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const adminRole = (user?.admin_role || 'analyst') as AdminRole
  const permissions = ADMIN_PERMISSIONS[adminRole]

  const hasPermission = (perm: string) =>
    permissions.includes('*') || permissions.includes(perm)

  const visibleNavItems = NAV_ITEMS.filter(item => hasPermission(item.permission))

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-gray-700">
          <span className="text-xl font-bold">
            {sidebarOpen ? '🛡️ Delaem Admin' : '🛡️'}
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              {user?.first_name?.[0] || 'A'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs text-gray-400 capitalize">{adminRole}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors w-full"
          >
            <LogOut size={16} />
            {sidebarOpen && <span className="text-sm">Выйти</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
```

### 6.5 Обновление App.tsx (роутинг)

```tsx
// frontend/src/App.tsx — обновить:

import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import SwipePage from './pages/SwipePage'
import MessagesPage from './pages/MessagesPage'
import ProfilePage from './pages/ProfilePage'
import AboutPage from './pages/AboutPage'
import ContactsPage from './pages/ContactsPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import EmployerDashboardPage from './pages/EmployerDashboardPage'

// Admin
import AdminGuard from './admin/components/AdminGuard'
import AdminLayout from './admin/components/AdminLayout'
import AdminDashboardPage from './admin/pages/AdminDashboardPage'
import AdminUsersPage from './admin/pages/AdminUsersPage'
import AdminModerationPage from './admin/pages/AdminModerationPage'
import AdminMatchesPage from './admin/pages/AdminMatchesPage'
import AdminMessengerPage from './admin/pages/AdminMessengerPage'
import AdminAIPage from './admin/pages/AdminAIPage'
import AdminMonetizationPage from './admin/pages/AdminMonetizationPage'
import AdminAnalyticsPage from './admin/pages/AdminAnalyticsPage'
import AdminSettingsPage from './admin/pages/AdminSettingsPage'
import AdminAuditPage from './admin/pages/AdminAuditPage'

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="employer" element={<EmployerDashboardPage />} />
        <Route path="swipe" element={<SwipePage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
      </Route>

      {/* Admin routes */}
      <Route element={<AdminGuard />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="moderation" element={<AdminModerationPage />} />
          <Route path="matches" element={<AdminMatchesPage />} />
          <Route path="messenger" element={<AdminMessengerPage />} />
          <Route path="ai" element={<AdminAIPage />} />
          <Route path="monetization" element={<AdminMonetizationPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="audit" element={<AdminAuditPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
```

### 6.6 Общие UI-компоненты для админки

```typescript
// frontend/src/admin/components/StatCard.tsx

interface StatCardProps {
  title: string
  value: string | number
  change?: number  // процент изменения
  icon: React.ReactNode
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple'
}

const COLORS = {
  blue: 'bg-blue-50 text-blue-600 border-blue-200',
  green: 'bg-green-50 text-green-600 border-green-200',
  red: 'bg-red-50 text-red-600 border-red-200',
  yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
  purple: 'bg-purple-50 text-purple-600 border-purple-200',
}

export default function StatCard({ title, value, change, icon, color = 'blue' }: StatCardProps) {
  return (
    <div className={`rounded-xl border p-6 ${COLORS[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-70">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {change !== undefined && (
            <p className={`text-sm mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% за неделю
            </p>
          )}
        </div>
        <div className="text-3xl opacity-30">{icon}</div>
      </div>
    </div>
  )
}
```

```typescript
// frontend/src/admin/components/DataTable.tsx

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

interface Column<T> {
  key: string
  label: string
  render?: (item: T) => React.ReactNode
  sortable?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  total: number
  page: number
  perPage: number
  onPageChange: (page: number) => void
  onSearch?: (query: string) => void
  searchPlaceholder?: string
  actions?: (item: T) => React.ReactNode
  loading?: boolean
}

export default function DataTable<T extends { id: number }>({
  columns, data, total, page, perPage,
  onPageChange, onSearch, searchPlaceholder,
  actions, loading,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const totalPages = Math.ceil(total / perPage)

  const handleSearch = (value: string) => {
    setSearch(value)
    onSearch?.(value)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border">
      {/* Search */}
      {onSearch && (
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={searchPlaceholder || 'Поиск...'}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {col.label}
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Действия</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-8 text-center text-gray-400">
                  Загрузка...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-8 text-center text-gray-400">
                  Нет данных
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm">
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3 text-right">
                      {actions(item)}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 border-t flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Показано {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} из {total}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-2 rounded-lg border disabled:opacity-30 hover:bg-gray-50"
          >
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const pageNum = i + 1
            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`w-8 h-8 rounded-lg text-sm ${
                  pageNum === page
                    ? 'bg-blue-600 text-white'
                    : 'border hover:bg-gray-50'
                }`}
              >
                {pageNum}
              </button>
            )
          })}
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-2 rounded-lg border disabled:opacity-30 hover:bg-gray-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
```

### 6.7 Обновление типов User (добавить admin_role)

```typescript
// Добавить в frontend/src/types/index.ts:

export interface User {
  // ... existing fields ...
  is_banned?: boolean
  admin_role?: 'superadmin' | 'moderator' | 'support' | 'analyst'
}
```

---

## 7. Модуль 1: Дашборд

### Backend

```python
# backend/app/api/v1/admin/endpoints/dashboard.py

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from datetime import datetime, timedelta

from .....core.database import get_db
from .....models.user import User
from .....models.resume import Resume
from .....models.vacancy import Vacancy
from .....models.match import Match
from .....models.message import Conversation, Message
from .....models.report import Report
from .....schemas.admin import DashboardMetrics
from ..deps import require_permission
from .....models.admin import Permission

router = APIRouter()


@router.get("/metrics", response_model=DashboardMetrics)
async def get_dashboard_metrics(
    admin_data=Depends(require_permission(Permission.DASHBOARD_VIEW)),
    db: AsyncSession = Depends(get_db),
):
    """Основные метрики платформы"""
    now = datetime.utcnow()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_ago = now - timedelta(days=7)

    # Пользователи
    total_users = await db.scalar(select(func.count(User.id)))
    active_today = await db.scalar(
        select(func.count(User.id))
        .where(User.updated_at >= today_start)
    )
    new_today = await db.scalar(
        select(func.count(User.id))
        .where(User.created_at >= today_start)
    )
    new_week = await db.scalar(
        select(func.count(User.id))
        .where(User.created_at >= week_ago)
    )

    # Контент
    total_resumes = await db.scalar(select(func.count(Resume.id)))
    total_vacancies = await db.scalar(select(func.count(Vacancy.id)))
    active_vacancies = await db.scalar(
        select(func.count(Vacancy.id))
        .where(Vacancy.is_active == True)
    )

    # Мэтчи
    total_matches = await db.scalar(select(func.count(Match.id)))
    matches_today = await db.scalar(
        select(func.count(Match.id))
        .where(Match.created_at >= today_start)
    )

    # Модерация
    pending_moderation_resumes = await db.scalar(
        select(func.count(Resume.id))
        .where(Resume.moderation_status == "pending")
    )
    pending_moderation_vacancies = await db.scalar(
        select(func.count(Vacancy.id))
        .where(Vacancy.moderation_status == "pending")
    )

    # Жалобы
    open_reports = await db.scalar(
        select(func.count(Report.id))
        .where(Report.status.in_(["open", "in_progress"]))
    )

    # Мессенджер
    total_conversations = await db.scalar(select(func.count(Conversation.id)))
    messages_today = await db.scalar(
        select(func.count(Message.id))
        .where(Message.created_at >= today_start)
    )

    return DashboardMetrics(
        total_users=total_users or 0,
        active_users_today=active_today or 0,
        new_users_today=new_today or 0,
        new_users_week=new_week or 0,
        total_resumes=total_resumes or 0,
        total_vacancies=total_vacancies or 0,
        active_vacancies=active_vacancies or 0,
        total_matches=total_matches or 0,
        matches_today=matches_today or 0,
        pending_moderation=(pending_moderation_resumes or 0) + (pending_moderation_vacancies or 0),
        open_reports=open_reports or 0,
        total_conversations=total_conversations or 0,
        messages_today=messages_today or 0,
    )


@router.get("/chart")
async def get_dashboard_chart(
    type: str = "users",  # users, matches, messages, revenue
    period: str = "7d",   # 7d, 30d, 90d
    admin_data=Depends(require_permission(Permission.DASHBOARD_VIEW)),
    db: AsyncSession = Depends(get_db),
):
    """Данные для графиков дашборда"""
    days = {"7d": 7, "30d": 30, "90d": 90}.get(period, 7)
    now = datetime.utcnow()

    labels = []
    data = []

    for i in range(days, 0, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        labels.append(day_start.strftime("%d.%m"))

        if type == "users":
            count = await db.scalar(
                select(func.count(User.id))
                .where(and_(User.created_at >= day_start, User.created_at < day_end))
            )
        elif type == "matches":
            count = await db.scalar(
                select(func.count(Match.id))
                .where(and_(Match.created_at >= day_start, Match.created_at < day_end))
            )
        elif type == "messages":
            count = await db.scalar(
                select(func.count(Message.id))
                .where(and_(Message.created_at >= day_start, Message.created_at < day_end))
            )
        else:
            count = 0

        data.append(count or 0)

    return {
        "labels": labels,
        "datasets": [
            {
                "label": {"users": "Новые пользователи", "matches": "Мэтчи",
                          "messages": "Сообщения"}.get(type, type),
                "data": data,
            }
        ],
    }
```

### Frontend

```tsx
// frontend/src/admin/pages/AdminDashboardPage.tsx

import { useEffect, useState } from 'react'
import { adminDashboardApi } from '../api'
import StatCard from '../components/StatCard'
import type { DashboardMetrics, ChartData } from '../types'
import {
  Users, FileText, Briefcase, Handshake,
  MessageSquare, AlertTriangle, Shield, Activity,
} from 'lucide-react'

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [chartType, setChartType] = useState<string>('users')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadChart()
  }, [chartType])

  const loadData = async () => {
    try {
      const { data } = await adminDashboardApi.getMetrics()
      setMetrics(data)
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadChart = async () => {
    try {
      const { data } = await adminDashboardApi.getChart(chartType, '30d')
      setChartData(data)
    } catch (error) {
      console.error('Failed to load chart:', error)
    }
  }

  if (loading || !metrics) {
    return <div className="flex items-center justify-center h-64">Загрузка...</div>
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">📊 Дашборд</h1>

      {/* Stat cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Всего пользователей"
          value={metrics.total_users.toLocaleString()}
          icon={<Users />}
          color="blue"
          change={12}
        />
        <StatCard
          title="Активные вакансии"
          value={metrics.active_vacancies}
          icon={<Briefcase />}
          color="green"
        />
        <StatCard
          title="Мэтчи сегодня"
          value={metrics.matches_today}
          icon={<Handshake />}
          color="purple"
        />
        <StatCard
          title="Сообщения сегодня"
          value={metrics.messages_today}
          icon={<MessageSquare />}
          color="yellow"
        />
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Новые за неделю"
          value={metrics.new_users_week}
          icon={<Activity />}
          color="green"
        />
        <StatCard
          title="Резюме"
          value={metrics.total_resumes}
          icon={<FileText />}
          color="blue"
        />
        <StatCard
          title="На модерации"
          value={metrics.pending_moderation}
          icon={<Shield />}
          color="yellow"
        />
        <StatCard
          title="Открытые жалобы"
          value={metrics.open_reports}
          icon={<AlertTriangle />}
          color="red"
        />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Динамика</h2>
          <div className="flex gap-2">
            {['users', 'matches', 'messages'].map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 rounded-lg text-sm ${
                  chartType === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {{ users: 'Пользователи', matches: 'Мэтчи', messages: 'Сообщения' }[type]}
              </button>
            ))}
          </div>
        </div>

        {/* Простой бар-чарт на CSS (без зависимостей) */}
        {chartData && (
          <div className="flex items-end gap-1 h-48">
            {chartData.datasets[0]?.data.map((value, i) => {
              const max = Math.max(...chartData.datasets[0].data, 1)
              const height = (value / max) * 100
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-400">{value}</span>
                  <div
                    className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                    style={{ height: `${height}%`, minHeight: value > 0 ? '4px' : '0' }}
                    title={`${chartData.labels[i]}: ${value}`}
                  />
                  {i % Math.ceil(chartData.labels.length / 7) === 0 && (
                    <span className="text-xs text-gray-400 mt-1">{chartData.labels[i]}</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
```

---

## 8. Модуль 2: Управление пользователями

### Backend

```python
# backend/app/api/v1/admin/endpoints/users.py

from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from datetime import datetime

from .....core.database import get_db
from .....models.user import User, UserRole
from .....models.resume import Resume
from .....models.vacancy import Vacancy
from .....models.match import Match
from .....models.admin import Permission, AdminProfile, AdminRole
from .....schemas.admin import (
    AdminUserListItem, UserBanRequest, UserRoleChangeRequest,
    UserVerifyRequest, PaginatedResponse,
)
from ..deps import require_permission, log_admin_action

router = APIRouter()


@router.get("", response_model=PaginatedResponse)
async def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str = Query(None),
    role: str = Query(None),
    status_filter: str = Query(None, alias="status"),
    admin_data=Depends(require_permission(Permission.USERS_VIEW)),
    db: AsyncSession = Depends(get_db),
):
    """Список пользователей с фильтрацией и поиском"""
    query = select(User)

    # Поиск
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            or_(
                User.email.ilike(search_pattern),
                User.first_name.ilike(search_pattern),
                User.last_name.ilike(search_pattern),
                User.phone.ilike(search_pattern),
            )
        )

    # Фильтр по роли
    if role:
        query = query.where(User.role == role)

    # Фильтр по статусу
    if status_filter == "active":
        query = query.where(and_(User.is_active == True, User.is_banned == False))
    elif status_filter == "banned":
        query = query.where(User.is_banned == True)
    elif status_filter == "inactive":
        query = query.where(User.is_active == False)
    elif status_filter == "unverified":
        query = query.where(User.is_verified == False)

    # Подсчёт
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)

    # Пагинация
    query = query.order_by(User.created_at.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)

    result = await db.execute(query)
    users = result.scalars().all()

    # Обогащение данными
    items = []
    for user in users:
        resume_count = await db.scalar(
            select(func.count(Resume.id)).where(Resume.user_id == user.id)
        )
        vacancy_count = await db.scalar(
            select(func.count(Vacancy.id)).where(Vacancy.employer_id == user.id)
        )
        match_count = await db.scalar(
            select(func.count(Match.id)).where(
                or_(Match.sender_id == user.id, Match.receiver_id == user.id)
            )
        )

        items.append(AdminUserListItem(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            role=user.role.value,
            is_active=user.is_active,
            is_verified=user.is_verified,
            is_banned=getattr(user, 'is_banned', False),
            created_at=user.created_at,
            has_resume=resume_count > 0,
            vacancies_count=vacancy_count or 0,
            matches_count=match_count or 0,
        ))

    return PaginatedResponse(
        items=items,
        total=total or 0,
        page=page,
        per_page=per_page,
        pages=-(-total // per_page) if total else 0,
    )


@router.get("/{user_id}")
async def get_user_detail(
    user_id: int,
    admin_data=Depends(require_permission(Permission.USERS_VIEW)),
    db: AsyncSession = Depends(get_db),
):
    """Детальная информация о пользователе"""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Подгружаем связанные данные
    resume = await db.scalar(select(Resume).where(Resume.user_id == user.id))
    vacancies_result = await db.execute(
        select(Vacancy).where(Vacancy.employer_id == user.id)
    )
    vacancies = vacancies_result.scalars().all()

    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "middle_name": user.middle_name,
            "role": user.role.value,
            "phone": user.phone,
            "telegram": user.telegram,
            "city": user.city,
            "is_active": user.is_active,
            "is_verified": user.is_verified,
            "is_banned": getattr(user, 'is_banned', False),
            "ban_reason": getattr(user, 'ban_reason', None),
            "created_at": user.created_at,
            "company_name": user.company_name,
        },
        "resume": resume,
        "vacancies": vacancies,
    }


@router.post("/{user_id}/ban")
async def ban_user(
    user_id: int,
    data: UserBanRequest,
    request: Request,
    admin_data=Depends(require_permission(Permission.USERS_BAN)),
    db: AsyncSession = Depends(get_db),
):
    """Заблокировать пользователя"""
    admin_user, admin_profile = admin_data

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Нельзя забанить суперадмина
    if user.role == UserRole.ADMIN:
        admin_p = await db.scalar(
            select(AdminProfile).where(AdminProfile.user_id == user.id)
        )
        if admin_p and admin_p.admin_role == AdminRole.SUPERADMIN:
            raise HTTPException(status_code=403, detail="Cannot ban superadmin")

    user.is_banned = True
    user.ban_reason = data.reason
    user.banned_at = datetime.utcnow()
    user.banned_by = admin_user.id
    user.is_active = False

    await db.commit()

    await log_admin_action(
        db, admin_user.id, "user.ban", "user", user_id,
        {"reason": data.reason}, request,
    )

    return {"message": f"User {user_id} banned", "reason": data.reason}


@router.post("/{user_id}/unban")
async def unban_user(
    user_id: int,
    request: Request,
    admin_data=Depends(require_permission(Permission.USERS_BAN)),
    db: AsyncSession = Depends(get_db),
):
    """Разблокировать пользователя"""
    admin_user, _ = admin_data

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_banned = False
    user.ban_reason = None
    user.banned_at = None
    user.banned_by = None
    user.is_active = True

    await db.commit()

    await log_admin_action(db, admin_user.id, "user.unban", "user", user_id, request=request)

    return {"message": f"User {user_id} unbanned"}


@router.post("/{user_id}/verify")
async def verify_user(
    user_id: int,
    data: UserVerifyRequest,
    request: Request,
    admin_data=Depends(require_permission(Permission.USERS_VERIFY)),
    db: AsyncSession = Depends(get_db),
):
    """Верифицировать / снять верификацию"""
    admin_user, _ = admin_data

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_verified = data.is_verified
    await db.commit()

    await log_admin_action(
        db, admin_user.id,
        "user.verify" if data.is_verified else "user.unverify",
        "user", user_id, request=request,
    )

    return {"message": f"User {user_id} verification set to {data.is_verified}"}


@router.post("/{user_id}/role")
async def change_user_role(
    user_id: int,
    data: UserRoleChangeRequest,
    request: Request,
    admin_data=Depends(require_permission(Permission.USERS_CHANGE_ROLE)),
    db: AsyncSession = Depends(get_db),
):
    """Сменить роль пользователя"""
    admin_user, admin_profile = admin_data

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Только superadmin может назначать админов
    if data.role == "admin" and admin_profile.admin_role != AdminRole.SUPERADMIN:
        raise HTTPException(status_code=403, detail="Only superadmin can create admins")

    old_role = user.role.value
    user.role = UserRole(data.role)

    # Если назначаем админом — создаём admin_profile
    if data.role == "admin" and data.admin_role:
        existing_profile = await db.scalar(
            select(AdminProfile).where(AdminProfile.user_id == user.id)
        )
        if existing_profile:
            existing_profile.admin_role = AdminRole(data.admin_role)
            existing_profile.is_active = True
        else:
            new_profile = AdminProfile(
                user_id=user.id,
                admin_role=AdminRole(data.admin_role),
                created_by=admin_user.id,
            )
            db.add(new_profile)

    await db.commit()

    await log_admin_action(
        db, admin_user.id, "user.change_role", "user", user_id,
        {"old_role": old_role, "new_role": data.role, "admin_role": data.admin_role},
        request,
    )

    return {"message": f"User {user_id} role changed from {old_role} to {data.role}"}


@router.delete("/{user_id}")
async def delete_user(
    user_id: int,
    request: Request,
    admin_data=Depends(require_permission(Permission.USERS_DELETE)),
    db: AsyncSession = Depends(get_db),
):
    """Удалить пользователя (soft delete — деактивация)"""
    admin_user, _ = admin_data

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Нельзя удалить superadmin
    if user.email == "superadmin@delaem.ru":
        raise HTTPException(status_code=403, detail="Cannot delete superadmin")

    user.is_active = False
    user.email = f"deleted_{user.id}_{user.email}"  # Освобождаем email
    await db.commit()

    await log_admin_action(db, admin_user.id, "user.delete", "user", user_id, request=request)

    return {"message": f"User {user_id} deleted (deactivated)"}
```

### Frontend

```tsx
// frontend/src/admin/pages/AdminUsersPage.tsx

import { useEffect, useState, useCallback } from 'react'
import { adminUsersApi } from '../api'
import DataTable from '../components/DataTable'
import type { AdminUserListItem, PaginatedResponse } from '../types'
import { Ban, CheckCircle, Shield, Trash2, Eye, UserCog } from 'lucide-react'

export default function AdminUsersPage() {
  const [data, setData] = useState<PaginatedResponse<AdminUserListItem> | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await adminUsersApi.list({
        page,
        per_page: 20,
        search: search || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
      })
      setData(data)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setLoading(false)
    }
  }, [page, search, roleFilter, statusFilter])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const handleBan = async (userId: number) => {
    const reason = prompt('Причина блокировки:')
    if (!reason) return
    await adminUsersApi.ban(userId, reason)
    loadUsers()
  }

  const handleUnban = async (userId: number) => {
    await adminUsersApi.unban(userId)
    loadUsers()
  }

  const handleVerify = async (userId: number, verified: boolean) => {
    await adminUsersApi.verify(userId, !verified)
    loadUsers()
  }

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name', label: 'Имя',
      render: (user: AdminUserListItem) => (
        <div>
          <p className="font-medium">{user.first_name} {user.last_name}</p>
          <p className="text-xs text-gray-400">{user.email}</p>
        </div>
      ),
    },
    {
      key: 'role', label: 'Роль',
      render: (user: AdminUserListItem) => {
        const colors: Record<string, string> = {
          worker: 'bg-blue-100 text-blue-700',
          employer: 'bg-green-100 text-green-700',
          admin: 'bg-purple-100 text-purple-700',
        }
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[user.role] || 'bg-gray-100'}`}>
            {user.role}
          </span>
        )
      },
    },
    {
      key: 'status', label: 'Статус',
      render: (user: AdminUserListItem) => (
        <div className="flex gap-1">
          {user.is_banned && <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">Бан</span>}
          {user.is_verified && <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">✓</span>}
          {!user.is_active && !user.is_banned && (
            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-500">Неактивен</span>
          )}
        </div>
      ),
    },
    {
      key: 'stats', label: 'Статистика',
      render: (user: AdminUserListItem) => (
        <div className="text-xs text-gray-500">
          {user.has_resume && '📄 '}
          {user.vacancies_count > 0 && `💼${user.vacancies_count} `}
          {user.matches_count > 0 && `🤝${user.matches_count}`}
        </div>
      ),
    },
    {
      key: 'created_at', label: 'Регистрация',
      render: (user: AdminUserListItem) =>
        new Date(user.created_at).toLocaleDateString('ru-RU'),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">👥 Управление пользователями</h1>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Все роли</option>
          <option value="worker">Соискатели</option>
          <option value="employer">Работодатели</option>
          <option value="admin">Админы</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Все статусы</option>
          <option value="active">Активные</option>
          <option value="banned">Забаненные</option>
          <option value="inactive">Неактивные</option>
          <option value="unverified">Неверифицированные</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={data?.items || []}
        total={data?.total || 0}
        page={page}
        perPage={20}
        onPageChange={setPage}
        onSearch={(q) => { setSearch(q); setPage(1) }}
        searchPlaceholder="Поиск по имени, email, телефону..."
        loading={loading}
        actions={(user) => (
          <div className="flex gap-1">
            <button
              onClick={() => handleVerify(user.id, user.is_verified)}
              className="p-1.5 rounded hover:bg-green-50 text-green-600"
              title={user.is_verified ? 'Снять верификацию' : 'Верифицировать'}
            >
              <CheckCircle size={16} />
            </button>
            <button
              onClick={() => user.is_banned ? handleUnban(user.id) : handleBan(user.id)}
              className={`p-1.5 rounded ${user.is_banned ? 'hover:bg-green-50 text-green-600' : 'hover:bg-red-50 text-red-600'}`}
              title={user.is_banned ? 'Разбанить' : 'Забанить'}
            >
              <Ban size={16} />
            </button>
          </div>
        )}
      />
    </div>
  )
}
```

---

## 9. Модуль 3: Модерация контента

### Backend

```python
# backend/app/api