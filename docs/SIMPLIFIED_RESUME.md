# Упрощённое создание резюме: Стратегия и техническая реализация

## Введение

Данный документ описывает стратегию **максимального упрощения создания резюме** для платформы Delaem. Цель — сделать процесс создания профиля быстрым, интуитивным и доступным для **всех профессий** (не только IT), чтобы конкурировать с HeadHunter.

**Ключевая метрика успеха:** Время от регистрации до первого свайпа < 2 минут.

---

# Часть 1: Анализ конкурентов

## 1.1 HeadHunter (HH.ru) — проблемы UX

### Текущие боли пользователей HH.ru

| Проблема | Влияние |
|----------|---------|
| Длинные формы | Высокий процент отказов при создании резюме |
| Много обязательных полей | Пользователи бросают на середине |
| Случайная отправка резюме | Нет подтверждения, легко свайпнуть не туда |
| Нет мобильной оптимизации редактора | Раздел навыков практически невозможно редактировать |
| Просмотренные вакансии остаются в ленте | Нет фильтрации уже просмотренного |

### Статистика рынка (2025)
- **3.2+ млн** активных резюме на HH.ru
- Рост числа резюме **+25% год к году**
- Конкуренция среди соискателей выросла **в 1.5 раза**

**Источник:** [HH.ru Статистика](https://stats.hh.ru/)

## 1.2 LinkedIn Easy Apply — лучшие практики

### Что делает хорошо:
- **One-click apply** — отправка профиля одним нажатием
- **Pre-fill из профиля** — автозаполнение из LinkedIn данных
- **4 сохранённых резюме** — быстрый выбор при отклике
- **Минимум вопросов** — только 3-5 быстрых полей

### Ключевой UX-паттерн:
```
Профиль → Easy Apply → Выбор резюме → 2-3 вопроса → Отправлено!
```

**Источник:** [LinkedIn Easy Apply Overview](https://learn.microsoft.com/en-us/linkedin/talent/easy-apply/easy-apply?view=li-lts-2025-07)

## 1.3 Indeed Career Scout — AI-автозаполнение

### Инновации 2025:
- **AI автозаполнение заявок** из профиля
- **Генерация резюме под вакансию** — адаптация ключевых слов
- **38% выше шанс найма** при использовании AI-помощника
- **Только мобильное приложение** — mobile-first подход

**Источник:** [Indeed Career Scout Review](https://jobcopilot.com/career-scout-review/)

## 1.4 Tinder-style приложения для работы

### Sorce (2024-2025)
- **7.5 млн свайпов** с момента запуска
- Свайп вправо → AI-агент подаёт заявку автоматически
- 5 бесплатных откликов в день
- Интервью в компаниях: Robinhood, Red Bull, Peloton

### Bumble Bizz
- Профессиональный нетворкинг в стиле dating app
- Женщины делают первый шаг (защита от спама)
- Фокус на career goals, не только опыт

**Источник:** [Sorce Jobs](https://www.sorce.jobs/), [Bumble Bizz](https://bumble.com/bizz)

---

# Часть 2: Концепция упрощённого резюме

## 2.1 Философия: "Меньше = Лучше"

### Традиционный подход (HH.ru)
```
Регистрация → Заполнение 20+ полей → Добавление опыта →
Добавление образования → Добавление навыков → Готово (30-60 мин)
```

### Наш подход (Delaem)
```
Регистрация (Social Login) → Quick Profile (3 поля) →
Свайп! → Постепенное дополнение профиля
```

## 2.2 Минимальное резюме (MVP Resume)

### Обязательные поля (Level 0 — "Быстрый старт")

Всего **3 поля** для начала свайпов:

| Поле | Тип | Пример |
|------|-----|--------|
| Имя | Авто из Social Login | Иван Петров |
| Желаемая позиция | Выбор из списка / ввод | Водитель, Официант, Python Developer |
| Город | Геолокация / выбор | Москва |

### Расширенные поля (Level 1 — "Базовый профиль")

Добавляются **по желанию** для улучшения мэтчинга:

| Поле | Тип | Важность |
|------|-----|----------|
| Зарплатные ожидания | Слайдер | Высокая |
| Опыт работы (лет) | Слайдер 0-20+ | Высокая |
| Тип занятости | Чекбоксы | Средняя |
| Навыки | Теги (макс. 10) | Средняя |

### Полный профиль (Level 2 — "Профессионал")

Для максимального мэтчинга:

| Секция | Элементы |
|--------|----------|
| Опыт работы | Компания, должность, период, описание |
| Образование | Учебное заведение, степень, специальность |
| Сертификаты | Название, год |
| О себе | Краткое описание (до 500 символов) |
| Фото | Аватар профиля |

## 2.3 Прогресс-бар профиля (Gamification)

### Концепция

Использование **Endowed Progress Effect** (как LinkedIn):

```
┌─────────────────────────────────────────────────────────────┐
│  Заполненность профиля                                       │
│  ████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  45%        │
│                                                              │
│  +15% — Добавьте навыки                                      │
│  +10% — Укажите опыт работы                                  │
│  +10% — Загрузите фото                                       │
└─────────────────────────────────────────────────────────────┘
```

### Уровни профиля

| Уровень | % заполнения | Бейдж | Преимущества |
|---------|--------------|-------|--------------|
| Новичок | 0-30% | — | Базовый свайпинг |
| Активный | 31-60% | ⭐ | Приоритет в выдаче |
| Профессионал | 61-85% | ⭐⭐ | +20% видимость |
| Суперстар | 86-100% | ⭐⭐⭐ | Топ выдачи + бейдж |

**Исследование:** LinkedIn увеличил заполняемость профилей на **55%** с помощью прогресс-бара.

**Источник:** [How LinkedIn Uses Gamification](https://thomas-lindemann.com/gamification-en/how-linkedin-uses-gamification-to-boost-engagement/)

---

# Часть 3: Способы создания резюме

## 3.1 Quick Profile (30 секунд)

### Сценарий

```
1. Пользователь входит через Social Login (Yandex ID/VK ID)
2. Имя и email автоматически заполняются
3. Показывается экран "Быстрый старт":
   - Кем хотите работать? [Поле с автодополнением]
   - Где ищете работу? [Геолокация / выбор города]
4. Кнопка "Начать свайпать!"
5. → Переход к SwipePage
```

### Wireframe

```
┌─────────────────────────────────────────┐
│                  Delaem                  │
│                                          │
│          Добро пожаловать, Иван!         │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ 🔍 Кем хотите работать?            │  │
│  │    Введите должность...            │  │
│  │    ─────────────────────           │  │
│  │    💡 Популярное:                  │  │
│  │    • Водитель                      │  │
│  │    • Продавец-консультант          │  │
│  │    • Официант                      │  │
│  │    • Менеджер по продажам          │  │
│  │    • Курьер                        │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ 📍 Москва                      ✓   │  │
│  │    (определено автоматически)      │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │     🚀 Начать свайпать!            │  │
│  └────────────────────────────────────┘  │
│                                          │
│  Заполните профиль позже для            │
│  лучших мэтчей →                        │
└─────────────────────────────────────────┘
```

## 3.2 Загрузка существующего резюме (AI-парсинг)

### Сценарий

```
1. Пользователь нажимает "У меня есть резюме"
2. Выбирает файл (PDF, DOCX) или фото резюме
3. AI парсит документ (GigaChat + OCR)
4. Показывается preview с извлечёнными данными
5. Пользователь подтверждает/редактирует
6. → Профиль заполнен автоматически
```

### Поддерживаемые форматы

| Формат | Метод обработки |
|--------|-----------------|
| PDF (текстовый) | Прямое извлечение текста |
| PDF (сканированный) | OCR → текст → NER |
| DOCX/DOC | python-docx → текст → NER |
| Фото (JPG/PNG) | OCR (Tesseract/GigaChat) → NER |
| HH.ru экспорт | Специализированный парсер |

### Технологии
- **OCR:** Tesseract, GigaChat Vision
- **NER:** ruBERT + GigaChat для сложных случаев
- **Точность:** 95%+ для структурированных резюме

**Источник:** [Top 10 OCR Resume Parser API](https://www.edenai.co/post/top-10-ocr-resume-parser-api)

## 3.3 Голосовое создание резюме (Voice-to-Resume)

### Сценарий

```
1. Пользователь нажимает "Рассказать о себе"
2. 30-60 секунд голосового ввода
3. AI транскрибирует и структурирует
4. Генерируется профиль
5. Пользователь подтверждает
```

### Промпт для GigaChat

```python
VOICE_TO_RESUME_PROMPT = """
Пользователь рассказал о себе голосом. Извлеки структурированные данные:

ТРАНСКРИПЦИЯ:
{transcription}

Верни JSON:
{{
  "desired_position": "Желаемая должность",
  "experience_years": число,
  "skills": ["навык1", "навык2"],
  "last_job": {{
    "company": "Компания",
    "position": "Должность"
  }},
  "city": "Город",
  "salary_expectation": число или null,
  "summary": "Краткое описание в 1-2 предложения"
}}
"""
```

### Преимущества
- **91% экономия времени** (25 мин вместо 4-6 часов)
- **3x выше callback rate** с AI-оптимизированным резюме
- Идеально для **мобильных пользователей**

**Источник:** [Voice to Resume Builder](https://www.hirective.com/learn/voice-to-resume-builder-free-a-step-by-step-guide)

## 3.4 Импорт из социальных сетей

### Поддерживаемые источники

| Источник | Данные | Реализация |
|----------|--------|------------|
| Yandex ID | Email, имя, фото | Yandex OAuth 2.0 |
| VK ID | Имя, фото, город, работа | VK ID API |
| Telegram | Имя, username, фото | Telegram Login Widget |

### OAuth Flow

```
┌────────────┐      ┌────────────┐      ┌────────────┐
│   Delaem   │─────▶│  Provider  │─────▶│  Callback  │
│  Frontend  │      │ (Yandex/VK)│      │  /oauth/cb │
└────────────┘      └────────────┘      └────────────┘
                                              │
                                              ▼
                                    ┌────────────────┐
                                    │  Автозаполнение │
                                    │  профиля       │
                                    └────────────────┘
```

**Источник:** [Social Login Comprehensive Guide](https://bettermode.com/blog/social-login)

---

# Часть 4: Шаблоны по профессиям

## 4.1 Категоризация профессий

### Основные категории

| Категория | Примеры профессий | Особенности резюме |
|-----------|-------------------|-------------------|
| IT | Developer, DevOps, QA, Designer | Навыки, стек, GitHub |
| Продажи | Менеджер, Консультант, Кассир | KPI, достижения |
| Сервис | Официант, Бармен, Хостес | График, опыт |
| Логистика | Водитель, Курьер, Экспедитор | Категория прав, авто |
| Производство | Рабочий, Оператор, Инженер | Разряд, допуски |
| Офис | Бухгалтер, HR, Секретарь | Программы, сертификаты |
| Медицина | Врач, Медсестра, Фармацевт | Специализация, сертификаты |
| Строительство | Прораб, Сварщик, Электрик | Допуски, разряды |

## 4.2 Адаптивные поля по профессии

### Пример: Водитель

```json
{
  "category": "logistics",
  "position": "Водитель",
  "required_fields": [
    {"name": "license_categories", "label": "Категории прав", "type": "multiselect",
     "options": ["A", "B", "C", "D", "E", "BE", "CE", "DE"]},
    {"name": "own_car", "label": "Свой автомобиль", "type": "boolean"},
    {"name": "experience_years", "label": "Стаж вождения", "type": "slider", "min": 0, "max": 30}
  ],
  "optional_fields": [
    {"name": "car_brand", "label": "Марка авто", "type": "text"},
    {"name": "routes", "label": "Знание маршрутов", "type": "multiselect",
     "options": ["Москва", "МО", "Межгород", "Международные"]}
  ]
}
```

### Пример: Официант

```json
{
  "category": "service",
  "position": "Официант",
  "required_fields": [
    {"name": "experience_years", "label": "Опыт работы", "type": "slider", "min": 0, "max": 10},
    {"name": "schedule", "label": "Готовность к графику", "type": "multiselect",
     "options": ["Полный день", "Сменный", "Ночные смены", "Выходные"]}
  ],
  "optional_fields": [
    {"name": "languages", "label": "Языки", "type": "multiselect",
     "options": ["Английский", "Немецкий", "Французский", "Китайский"]},
    {"name": "cuisine_experience", "label": "Опыт кухни", "type": "multiselect",
     "options": ["Европейская", "Азиатская", "Fine dining", "Fast food"]}
  ]
}
```

### Пример: Python Developer

```json
{
  "category": "it",
  "position": "Python Developer",
  "required_fields": [
    {"name": "skills", "label": "Технологии", "type": "tags",
     "suggestions": ["Python", "Django", "FastAPI", "Flask", "PostgreSQL", "Redis"]},
    {"name": "experience_years", "label": "Опыт разработки", "type": "slider", "min": 0, "max": 15}
  ],
  "optional_fields": [
    {"name": "github", "label": "GitHub", "type": "url"},
    {"name": "english_level", "label": "Уровень английского", "type": "select",
     "options": ["A1", "A2", "B1", "B2", "C1", "C2"]},
    {"name": "work_format", "label": "Формат работы", "type": "multiselect",
     "options": ["Офис", "Удалённо", "Гибрид"]}
  ]
}
```

## 4.3 Автоопределение категории

```python
async def detect_profession_category(position: str) -> str:
    """
    Определение категории профессии по названию позиции.
    Использует GigaChat для сложных случаев.
    """
    # Быстрый lookup по ключевым словам
    keywords = {
        "it": ["developer", "разработчик", "программист", "devops", "qa", "тестировщик"],
        "logistics": ["водитель", "курьер", "экспедитор", "грузчик"],
        "service": ["официант", "бармен", "хостес", "администратор"],
        "sales": ["менеджер по продажам", "продавец", "консультант"],
        # ... другие категории
    }

    position_lower = position.lower()
    for category, words in keywords.items():
        if any(word in position_lower for word in words):
            return category

    # Fallback на GigaChat для сложных случаев
    return await classify_with_gigachat(position)
```

---

# Часть 5: Mobile-First UX

## 5.1 Принципы мобильного дизайна

### Touch Targets

| Элемент | Минимальный размер |
|---------|-------------------|
| Кнопки | 44x44px (iOS) / 48x48px (Android) |
| Поля ввода | 44-48px высота |
| Элементы списка | 44px + 16px padding |
| Отступ между элементами | Минимум 8px |

### One-Tap Actions

- Телефоны — кликабельны для звонка
- Email — открывает почтовый клиент
- Адрес — открывает карты
- Свайп влево/вправо — основное действие

**Источник:** [Mobile-First Resume Design](https://blog.theinterviewguys.com/mobile-first-resume-design/)

## 5.2 Progressive Disclosure

### Концепция

Показываем информацию **постепенно**, не перегружая пользователя.

### Реализация в Delaem

```
Шаг 1: Quick Profile (3 поля)
        ↓
Шаг 2: Начать свайпать!
        ↓
[После 10 свайпов]
        ↓
Шаг 3: "Добавьте навыки для лучших мэтчей" (мягкий nudge)
        ↓
[После первого мэтча]
        ↓
Шаг 4: "Заполните опыт работы, чтобы произвести впечатление"
```

**Источник:** [Progressive Disclosure in UX](https://www.nngroup.com/articles/progressive-disclosure/)

## 5.3 Wireframes основных экранов

### Экран создания профиля (Mobile)

```
┌─────────────────────────────┐
│ ←                    Delaem │
├─────────────────────────────┤
│                             │
│     Создайте профиль        │
│     за 30 секунд            │
│                             │
│  ┌───────────────────────┐  │
│  │ 👤 Иван Петров        │  │
│  │    (из Yandex)        │  │
│  └───────────────────────┘  │
│                             │
│  Кем хотите работать?       │
│  ┌───────────────────────┐  │
│  │ 🔍 Начните вводить... │  │
│  └───────────────────────┘  │
│                             │
│  Популярные:                │
│  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │Води-│ │Офи- │ │Прода│   │
│  │тель │ │циант│ │вец  │   │
│  └─────┘ └─────┘ └─────┘   │
│                             │
│  Город                      │
│  ┌───────────────────────┐  │
│  │ 📍 Москва          ✓  │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │   🚀 Начать свайпать  │  │
│  └───────────────────────┘  │
│                             │
│  Заполнить профиль позже →  │
└─────────────────────────────┘
```

### Экран дополнения профиля (после свайпов)

```
┌─────────────────────────────┐
│ ←  Улучшите свой профиль    │
├─────────────────────────────┤
│                             │
│  ████████░░░░░░░░░░░  45%   │
│                             │
│  +20% — Добавьте навыки     │
│  ┌───────────────────────┐  │
│  │ + Добавить навык      │  │
│  └───────────────────────┘  │
│                             │
│  +15% — Укажите опыт работы │
│  ┌───────────────────────┐  │
│  │ + Добавить опыт       │  │
│  └───────────────────────┘  │
│                             │
│  +10% — Загрузите фото      │
│  ┌───────────────────────┐  │
│  │ 📷 Загрузить          │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │   Продолжить свайпать │  │
│  └───────────────────────┘  │
│                             │
└─────────────────────────────┘
```

---

# Часть 6: Техническая реализация

## 6.1 Изменения в моделях данных

### Новая модель Resume (упрощённая)

```python
# backend/app/models/resume.py

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    # Level 0 - Минимальные поля (обязательные)
    desired_position = Column(String(200), nullable=False)  # Обязательно!
    city = Column(String(100), nullable=False)  # Обязательно!

    # Level 1 - Базовые поля (опциональные)
    title = Column(String(200), nullable=True)  # Было обязательным!
    summary = Column(Text, nullable=True)
    desired_salary_min = Column(Integer, nullable=True)
    desired_salary_max = Column(Integer, nullable=True)
    experience_years = Column(Float, default=0)
    employment_type = Column(String(50), nullable=True)

    # Новые поля
    profession_category = Column(String(50), nullable=True)  # IT, logistics, service...
    profile_completion = Column(Integer, default=15)  # Процент заполненности

    # Метаданные
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="resume")
    skills = relationship("Skill", back_populates="resume", cascade="all, delete-orphan")
    experiences = relationship("Experience", back_populates="resume", cascade="all, delete-orphan")
    education = relationship("Education", back_populates="resume", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    name = Column(String(100), nullable=False)
    level = Column(String(50), nullable=True)  # beginner, intermediate, advanced, expert
    is_primary = Column(Boolean, default=False)  # Ключевой навык для категории

    resume = relationship("Resume", back_populates="skills")
```

## 6.2 Новые API эндпоинты

### Quick Profile Create

```python
# backend/app/api/v1/endpoints/resumes.py

class QuickProfileCreate(BaseModel):
    """Минимальный профиль для быстрого старта."""
    desired_position: str
    city: str
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None


@router.post("/quick", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def create_quick_profile(
    data: QuickProfileCreate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """
    Создание минимального профиля за 30 секунд.

    Только 2 обязательных поля:
    - desired_position: Желаемая должность
    - city: Город поиска работы
    """
    # Проверяем, нет ли уже резюме
    result = await db.execute(select(Resume).where(Resume.user_id == current_user.id))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="У пользователя уже есть резюме"
        )

    # Определяем категорию профессии
    category = await detect_profession_category(data.desired_position)

    # Создаём минимальный профиль
    resume = Resume(
        user_id=current_user.id,
        desired_position=data.desired_position,
        city=data.city,
        desired_salary_min=data.salary_min,
        desired_salary_max=data.salary_max,
        profession_category=category,
        profile_completion=15,  # Базовый уровень
        title=f"{data.desired_position} — {current_user.first_name}"  # Автогенерация
    )

    db.add(resume)
    await db.commit()
    await db.refresh(resume)

    return resume
```

### Resume Upload & Parse

```python
@router.post("/upload", response_model=ResumeResponse)
async def upload_and_parse_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """
    Загрузка и AI-парсинг существующего резюме.

    Поддерживаемые форматы: PDF, DOCX, JPG, PNG
    """
    # Валидация формата
    allowed_types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                     "image/jpeg", "image/png"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Неподдерживаемый формат файла")

    # Читаем файл
    content = await file.read()

    # Парсим через AI
    parsed_data = await resume_parser.parse(content, file.filename)

    # Создаём или обновляем резюме
    resume = await create_or_update_resume_from_parsed(
        user_id=current_user.id,
        parsed_data=parsed_data,
        db=db
    )

    return resume
```

### Voice-to-Resume

```python
@router.post("/voice", response_model=ResumeResponse)
async def create_resume_from_voice(
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """
    Создание резюме из голосового сообщения.

    Поддерживаемые форматы: MP3, WAV, OGG, M4A
    """
    # Транскрибируем аудио
    transcription = await transcribe_audio(audio)

    # Извлекаем структурированные данные через GigaChat
    parsed_data = await extract_resume_from_voice(transcription)

    # Создаём профиль
    resume = await create_resume_from_parsed(
        user_id=current_user.id,
        parsed_data=parsed_data,
        db=db
    )

    return resume
```

### Profile Completion Calculator

```python
@router.get("/me/completion", response_model=ProfileCompletionResponse)
async def get_profile_completion(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """
    Получение статуса заполненности профиля с рекомендациями.
    """
    resume = await get_user_resume(current_user.id, db)

    completion = calculate_completion(resume)
    suggestions = get_completion_suggestions(resume)

    return ProfileCompletionResponse(
        percentage=completion.percentage,
        level=completion.level,  # "Новичок", "Активный", "Профессионал", "Суперстар"
        suggestions=suggestions,
        next_milestone=completion.next_milestone
    )


def calculate_completion(resume: Resume) -> CompletionResult:
    """Расчёт процента заполненности."""
    score = 0
    max_score = 100

    # Level 0 — базовые поля (15%)
    if resume.desired_position:
        score += 10
    if resume.city:
        score += 5

    # Level 1 — расширенные поля (35%)
    if resume.desired_salary_min or resume.desired_salary_max:
        score += 10
    if resume.experience_years > 0:
        score += 10
    if resume.employment_type:
        score += 5
    if len(resume.skills) >= 3:
        score += 10

    # Level 2 — полный профиль (50%)
    if len(resume.experiences) > 0:
        score += 15
    if len(resume.education) > 0:
        score += 10
    if resume.summary and len(resume.summary) > 50:
        score += 10
    if resume.user.avatar_url:
        score += 10
    if resume.user.phone:
        score += 5

    # Определяем уровень
    if score >= 86:
        level = "Суперстар"
    elif score >= 61:
        level = "Профессионал"
    elif score >= 31:
        level = "Активный"
    else:
        level = "Новичок"

    return CompletionResult(
        percentage=score,
        level=level,
        next_milestone=get_next_milestone(score)
    )
```

## 6.3 Frontend компоненты

### QuickProfileWizard.tsx

```tsx
// frontend/src/components/QuickProfileWizard.tsx

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Briefcase, ChevronRight } from 'lucide-react'
import Button from './ui/Button'
import Input from './ui/Input'
import { useAuthStore } from '../store/authStore'
import { api } from '../services/api'

const POPULAR_POSITIONS = [
  'Водитель', 'Официант', 'Продавец-консультант',
  'Курьер', 'Менеджер по продажам', 'Кассир'
]

export default function QuickProfileWizard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [position, setPosition] = useState('')
  const [city, setCity] = useState('Москва') // Можно определить по геолокации
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      await api.post('/resumes/quick', {
        desired_position: position,
        city: city
      })
      navigate('/swipe')
    } catch (error) {
      console.error('Failed to create profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Добро пожаловать, {user?.first_name}!
          </h1>
          <p className="text-dark-300">
            Создайте профиль за 30 секунд и начните искать работу
          </p>
        </div>

        <div className="space-y-6">
          {/* Position Input */}
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">
              <Briefcase size={16} className="inline mr-2" />
              Кем хотите работать?
            </label>
            <Input
              icon={<Search size={18} />}
              placeholder="Введите должность..."
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            />

            {/* Popular positions */}
            <div className="flex flex-wrap gap-2 mt-3">
              {POPULAR_POSITIONS.map((pos) => (
                <motion.button
                  key={pos}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPosition(pos)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-colors
                    ${position === pos
                      ? 'bg-accent-500 text-white'
                      : 'bg-dark-700 text-dark-200 hover:bg-dark-600'
                    }`}
                >
                  {pos}
                </motion.button>
              ))}
            </div>
          </div>

          {/* City Input */}
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">
              <MapPin size={16} className="inline mr-2" />
              Где ищете работу?
            </label>
            <Input
              icon={<MapPin size={18} />}
              placeholder="Город..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!position || !city || isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? 'Создаём профиль...' : 'Начать свайпать!'}
            <ChevronRight size={20} className="ml-2" />
          </Button>

          {/* Skip link */}
          <button
            onClick={() => navigate('/profile/complete')}
            className="w-full text-center text-sm text-dark-400 hover:text-accent-400 transition-colors"
          >
            Заполнить профиль полностью →
          </button>
        </div>
      </motion.div>
    </div>
  )
}
```

### ProfileCompletionBar.tsx

```tsx
// frontend/src/components/ProfileCompletionBar.tsx

import { motion } from 'framer-motion'
import { ChevronRight, Star } from 'lucide-react'

interface ProfileCompletionBarProps {
  percentage: number
  level: string
  suggestions: { action: string; bonus: number }[]
  onSuggestionClick: (action: string) => void
}

const LEVEL_COLORS = {
  'Новичок': 'from-gray-500 to-gray-400',
  'Активный': 'from-blue-500 to-blue-400',
  'Профессионал': 'from-accent-500 to-amber-400',
  'Суперстар': 'from-yellow-400 to-orange-500'
}

export default function ProfileCompletionBar({
  percentage,
  level,
  suggestions,
  onSuggestionClick
}: ProfileCompletionBarProps) {
  return (
    <div className="bg-dark-800 rounded-2xl p-4 border border-dark-700">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-white font-medium">Профиль</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium
            bg-gradient-to-r ${LEVEL_COLORS[level]} text-white`}>
            {level}
          </span>
        </div>
        <span className="text-2xl font-bold text-white">{percentage}%</span>
      </div>

      {/* Progress Bar */}
      <div className="h-3 bg-dark-700 rounded-full overflow-hidden mb-4">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${LEVEL_COLORS[level]} rounded-full`}
        />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          {suggestions.slice(0, 3).map((suggestion, index) => (
            <motion.button
              key={suggestion.action}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSuggestionClick(suggestion.action)}
              className="w-full flex items-center justify-between p-2 rounded-xl
                bg-dark-700/50 hover:bg-dark-700 transition-colors group"
            >
              <span className="text-dark-200 text-sm">{suggestion.action}</span>
              <div className="flex items-center gap-2">
                <span className="text-accent-400 text-sm font-medium">
                  +{suggestion.bonus}%
                </span>
                <ChevronRight size={16} className="text-dark-400
                  group-hover:text-accent-400 transition-colors" />
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  )
}
```

## 6.4 AI Service для парсинга

```python
# backend/app/services/resume_parser.py

from gigachat import GigaChat
from typing import Optional
import fitz  # PyMuPDF
from docx import Document
import pytesseract
from PIL import Image
import io


class ResumeParserService:
    """
    Сервис парсинга резюме с поддержкой различных форматов.
    """

    def __init__(self, gigachat_credentials: str):
        self.gigachat_credentials = gigachat_credentials

    async def parse(self, content: bytes, filename: str) -> ParsedResume:
        """
        Главный метод парсинга резюме.
        """
        # Определяем тип файла
        file_ext = filename.lower().split('.')[-1]

        # Извлекаем текст
        if file_ext == 'pdf':
            text = self._extract_from_pdf(content)
        elif file_ext in ['docx', 'doc']:
            text = self._extract_from_docx(content)
        elif file_ext in ['jpg', 'jpeg', 'png']:
            text = await self._extract_from_image(content)
        else:
            raise ValueError(f"Неподдерживаемый формат: {file_ext}")

        # Парсим через GigaChat
        parsed_data = await self._parse_with_gigachat(text)

        return parsed_data

    def _extract_from_pdf(self, content: bytes) -> str:
        """Извлечение текста из PDF."""
        doc = fitz.open(stream=content, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        return text

    def _extract_from_docx(self, content: bytes) -> str:
        """Извлечение текста из DOCX."""
        doc = Document(io.BytesIO(content))
        return "\n".join([para.text for para in doc.paragraphs])

    async def _extract_from_image(self, content: bytes) -> str:
        """OCR для изображений."""
        image = Image.open(io.BytesIO(content))

        # Сначала пробуем Tesseract
        text = pytesseract.image_to_string(image, lang='rus+eng')

        # Если текст слишком короткий, используем GigaChat Vision
        if len(text.strip()) < 100:
            text = await self._ocr_with_gigachat(content)

        return text

    async def _parse_with_gigachat(self, text: str) -> ParsedResume:
        """Структурирование текста через GigaChat."""
        async with GigaChat(
            credentials=self.gigachat_credentials,
            model="GigaChat-2-Pro",
            verify_ssl_certs=False
        ) as giga:
            prompt = RESUME_PARSING_PROMPT.format(resume_text=text)
            response = await giga.achat(prompt)

            # Парсим JSON из ответа
            parsed = self._extract_json(response.choices[0].message.content)

            return ParsedResume(**parsed)

    async def _ocr_with_gigachat(self, content: bytes) -> str:
        """OCR через GigaChat Vision."""
        import base64

        image_base64 = base64.b64encode(content).decode()

        async with GigaChat(
            credentials=self.gigachat_credentials,
            model="GigaChat-2-Max",  # Vision доступен в Max
            verify_ssl_certs=False
        ) as giga:
            # Отправляем изображение с запросом на извлечение текста
            response = await giga.achat([
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Извлеки весь текст из этого резюме:"},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"}}
                    ]
                }
            ])

            return response.choices[0].message.content
```

---

# Часть 7: Roadmap внедрения

## Этап 1: MVP (Быстрый старт)

- [ ] Эндпоинт `/resumes/quick` для минимального профиля
- [ ] Компонент QuickProfileWizard
- [ ] Social Login (Yandex ID, VK ID)
- [ ] Автоопределение города по геолокации
- [ ] Базовый прогресс-бар профиля

## Этап 2: AI-парсинг

- [ ] Загрузка и парсинг PDF/DOCX
- [ ] OCR для изображений (Tesseract + GigaChat)
- [ ] Preview и редактирование распознанных данных
- [ ] Импорт HH.ru резюме (парсинг экспорта)

## Этап 3: Голосовой ввод

- [ ] Запись голоса в браузере (Web Audio API)
- [ ] Транскрипция через Whisper / GigaChat
- [ ] Структурирование через GigaChat
- [ ] Подтверждение и редактирование

## Этап 4: Шаблоны по профессиям

- [ ] База категорий профессий (50+ категорий)
- [ ] Адаптивные поля для каждой категории
- [ ] Автодополнение навыков по категории
- [ ] Рекомендации по заполнению

## Этап 5: Gamification

- [ ] Полноценный прогресс-бар с бейджами
- [ ] Push-уведомления о заполнении профиля
- [ ] Приоритет в выдаче для заполненных профилей
- [ ] "Суперстар" бейдж в профиле

---

# Часть 8: Метрики успеха

## KPI для отслеживания

| Метрика | Цель | Текущее (HH) |
|---------|------|--------------|
| Time to first swipe | < 2 мин | 30-60 мин |
| Profile completion rate | > 60% | ~40% |
| Drop-off at registration | < 20% | ~50% |
| Mobile conversion | > 70% | ~45% |
| Return rate (D7) | > 40% | ~25% |

## A/B тесты

1. **Quick Profile vs Full Form** — сравнение конверсии
2. **Progress Bar Position** — под аватаром vs отдельный блок
3. **Suggestions Timing** — после 10 vs 20 свайпов
4. **Voice Input Adoption** — кнопка vs предложение

---

## Источники

### UX и Best Practices
- [Mobile-First Resume Design](https://blog.theinterviewguys.com/mobile-first-resume-design/)
- [Progressive Disclosure in UX](https://www.nngroup.com/articles/progressive-disclosure/)
- [How LinkedIn Uses Gamification](https://thomas-lindemann.com/gamification-en/how-linkedin-uses-gamification-to-boost-engagement/)

### Конкуренты
- [LinkedIn Easy Apply Overview](https://learn.microsoft.com/en-us/linkedin/talent/easy-apply/easy-apply?view=li-lts-2025-07)
- [Indeed Career Scout Review](https://jobcopilot.com/career-scout-review/)
- [Sorce Jobs](https://www.sorce.jobs/)
- [Bumble Bizz](https://bumble.com/bizz)
- [HH.ru Статистика](https://stats.hh.ru/)

### Технологии
- [Top 10 OCR Resume Parser API](https://www.edenai.co/post/top-10-ocr-resume-parser-api)
- [Voice to Resume Builder](https://www.hirective.com/learn/voice-to-resume-builder-free-a-step-by-step-guide)
- [Social Login Guide](https://bettermode.com/blog/social-login)

### Шаблоны резюме
- [Blue Collar Resume Examples](https://www.livecareer.com/resume-examples/all/blue-collar-worker)
- [Indeed Blue Collar Tips](https://www.indeed.com/career-advice/resumes-cover-letters/blue-collar-resume-tips)

---

*Последнее обновление: Январь 2026*
