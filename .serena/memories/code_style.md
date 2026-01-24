# Стиль и конвенции кода

## Общие правила
- Все тексты UI и документация на **русском языке**
- **Светлая тема** — основной дизайн
- Строгая типизация везде

## Python (Backend)

### Стиль
- Асинхронный код везде (`async/await`)
- Типизация через type hints
- Pydantic для валидации данных
- SQLAlchemy 2.0 стиль (select statements)

### Naming
- Классы: `PascalCase` (User, UserRole)
- Функции/методы: `snake_case` (get_password_hash, refresh_token)
- Переменные: `snake_case`
- Константы: `UPPER_SNAKE_CASE`

### Структура эндпоинтов
```python
@router.post("/endpoint", response_model=Schema, status_code=status.HTTP_201_CREATED)
async def endpoint_name(data: InputSchema, db: AsyncSession = Depends(get_db)):
    # логика
    return result
```

### Модели SQLAlchemy
```python
class ModelName(Base):
    __tablename__ = "table_name"
    
    id = Column(Integer, primary_key=True, index=True)
    field = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
```

## TypeScript/React (Frontend)

### Стиль
- Функциональные компоненты с hooks
- TypeScript строгий режим
- Framer Motion для анимаций
- Tailwind CSS для стилей

### Naming
- Компоненты: `PascalCase` (Button, LoginPage)
- Функции/хуки: `camelCase` (useState, handleClick)
- Файлы компонентов: `PascalCase.tsx`
- Типы/интерфейсы: `PascalCase` (ButtonProps, User)

### Структура компонента
```tsx
interface ComponentProps {
  prop?: string
}

const Component = ({ prop = 'default' }: ComponentProps) => {
  return <div>{prop}</div>
}

export default Component
```

### UI компоненты
- Использовать `clsx` для условных классов
- `forwardRef` для компонентов форм
- Варианты через props (variant, size)

## Организация импортов
Python: стандартная библиотека → сторонние → локальные
TypeScript: react → сторонние библиотеки → локальные компоненты → типы
