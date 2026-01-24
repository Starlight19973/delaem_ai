# Настройка Claude Code для проекта Delaem

Руководство по оптимизации работы с Claude Code на основе [статьи на Habr](https://habr.com/ru/articles/987826/).

## Быстрый старт

### 1. Создать файл настроек проекта

Создайте файл `.claude/settings.json` в корне проекта:

```json
{
  "plansDirectory": "./docs/plans",
  "language": "russian",
  "enableAllProjectMcpServers": true,
  "autoUpdatesChannel": "stable",
  "cleanupPeriodDays": 14,

  "permissions": {
    "allow": [
      "Bash(npm:*)",
      "Bash(npx:*)",
      "Bash(docker:*)",
      "Bash(docker-compose:*)",
      "Bash(git:*)",
      "Bash(cd:*)",
      "Bash(ls:*)",
      "Bash(mkdir:*)",
      "Bash(cat:*)",
      "Bash(echo:*)",
      "Bash(python:*)",
      "Bash(pip:*)",
      "Bash(alembic:*)",
      "Bash(pytest:*)",
      "Edit(frontend/src/**)",
      "Edit(backend/app/**)",
      "Edit(docs/**)",
      "Read(**)"
    ],
    "deny": [
      "Bash(rm -rf:*)",
      "Bash(sudo:*)"
    ],
    "defaultMode": "acceptEdits"
  },

  "env": {
    "ENABLE_TOOL_SEARCH": "auto:5",
    "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE": "85",
    "MAX_MCP_OUTPUT_TOKENS": "30000",
    "BASH_DEFAULT_TIMEOUT_MS": "300000"
  },

  "hooks": {
    "SessionStart": [{
      "matcher": "",
      "hooks": [{
        "type": "command",
        "command": "echo 'Delaem project session started'",
        "once": true
      }]
    }]
  }
}
```

### 2. Локальные настройки (не коммитить)

Создайте `.claude/settings.local.json` для личных настроек:

```json
{
  "model": "claude-sonnet-4-20250514",
  "alwaysThinkingEnabled": true,
  "env": {
    "MAX_THINKING_TOKENS": "50000"
  }
}
```

Добавьте в `.gitignore`:
```
.claude/settings.local.json
```

## Структура настроек

### Приоритет конфигураций

| Приоритет | Файл | Назначение |
|-----------|------|-----------|
| Высший | `.claude/settings.local.json` | Личные настройки (gitignore) |
| Средний | `.claude/settings.json` | Общие для команды (коммитить) |
| Низший | `~/.claude/settings.json` | Глобальные дефолты |

## Разрешения (Permissions)

### Frontend разработка
```json
{
  "permissions": {
    "allow": [
      "Bash(npm:*)",
      "Bash(npx:*)",
      "Edit(frontend/src/**)",
      "Edit(frontend/*.json)",
      "Edit(frontend/*.config.*)"
    ]
  }
}
```

### Backend разработка
```json
{
  "permissions": {
    "allow": [
      "Bash(python:*)",
      "Bash(pip:*)",
      "Bash(alembic:*)",
      "Bash(pytest:*)",
      "Edit(backend/app/**)",
      "Edit(backend/alembic/**)"
    ]
  }
}
```

### Docker операции
```json
{
  "permissions": {
    "allow": [
      "Bash(docker:*)",
      "Bash(docker-compose:*)",
      "Bash(docker compose:*)"
    ]
  }
}
```

## Переменные окружения

### Производительность
| Переменная | Значение | Описание |
|------------|----------|----------|
| `ENABLE_TOOL_SEARCH` | `auto:5` | Ленивая загрузка инструментов, экономит ~76K токенов |
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` | `85` | Автосжатие контекста при 85% |
| `MAX_MCP_OUTPUT_TOKENS` | `30000` | Лимит вывода MCP |
| `MAX_THINKING_TOKENS` | `50000` | Лимит Extended Thinking |

### Таймауты
| Переменная | Значение | Описание |
|------------|----------|----------|
| `BASH_DEFAULT_TIMEOUT_MS` | `300000` | 5 минут для обычных команд |
| `BASH_MAX_TIMEOUT_MS` | `600000` | 10 минут максимум |
| `MCP_TIMEOUT` | `60000` | Таймаут MCP соединения |
| `MCP_TOOL_TIMEOUT` | `120000` | Таймаут MCP инструментов |

## MCP серверы

### Рекомендуемые для проекта

1. **Serena** - семантический анализ кода (уже установлен)
2. **Memory Bank** - память между сессиями (уже установлен)
3. **Playwright** - браузерная автоматизация (уже установлен)

### Настройка в settings.json
```json
{
  "enableAllProjectMcpServers": true,
  "permissions": {
    "allow": [
      "mcp__serena__*",
      "mcp__memory-bank__*"
    ]
  }
}
```

## Hooks (автоматизация)

### Доступные события
- `SessionStart` / `SessionEnd` - начало/конец сессии
- `PreToolUse` / `PostToolUse` - до/после использования инструмента
- `PreCompact` - перед сжатием контекста
- `UserPromptSubmit` - отправка промпта

### Примеры для Delaem

**Проверка типов при сохранении:**
```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit(frontend/**/*.tsx)",
      "hooks": [{
        "type": "command",
        "command": "cd frontend && npx tsc --noEmit"
      }]
    }]
  }
}
```

**Запуск линтера:**
```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit(frontend/**)",
      "hooks": [{
        "type": "command",
        "command": "cd frontend && npm run lint"
      }]
    }]
  }
}
```

## Планы (Plans)

Настройка сохранения планов в проект:

```json
{
  "plansDirectory": "./docs/plans"
}
```

Планы будут сохраняться в `docs/plans/` и могут коммититься в git.

## Результаты оптимизации

| Метрика | До оптимизации | После |
|---------|----------------|-------|
| Запросов подтверждения за сессию | ~50 | 0-5 |
| Контекст при старте | ~143K токенов (72%) | ~67K (34%) |
| Планы в git | Нет | Да |
| Экономия токенов | — | +76K (+133%) |

## Полезные команды

```bash
# Проверить текущие настройки
claude config list

# Инициализировать проект
claude --init

# Запустить с определёнными инструментами
claude --tools Read,Write,Bash,Edit

# Посмотреть версию
claude --version
```

## Ссылки

- [Оригинальная статья на Habr](https://habr.com/ru/articles/987826/)
- [Официальная документация](https://docs.anthropic.com/en/docs/claude-code/settings)
- [Claude Code Orchestrator Kit](https://github.com/igormaslennikov-io/claude-code-orchestrator-kit)
