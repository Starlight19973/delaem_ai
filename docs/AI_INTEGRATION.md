# Интеграция AI для анализа резюме и вакансий

## Обзор

Данный документ описывает комплексную стратегию интеграции AI-модулей для платформы Delaem. AI будет использоваться для автоматизации анализа резюме, вакансий, расчета совместимости кандидатов и работодателей, а также для предоставления персонализированных рекомендаций.

---

# Часть 1: Цели и задачи AI в проекте Delaem

## 1.1 Зачем нужен AI в нашем проекте?

### Проблемы традиционного рекрутинга

1. **Масштаб:** Рекрутеры получают сотни резюме на одну вакансию, физически невозможно качественно оценить каждое
2. **Субъективность:** Человеческий фактор приводит к предвзятости в оценке кандидатов
3. **Неточность мэтчинга:** Ключевые слова не отражают реальный опыт и потенциал кандидата
4. **Затраты времени:** До 75% времени рекрутера уходит на первичный скрининг
5. **Упущенные таланты:** Хорошие кандидаты теряются из-за нестандартного оформления резюме

### Что даст AI платформе Delaem

| Метрика | Без AI | С AI | Улучшение |
|---------|--------|------|-----------|
| Время на скрининг 1 резюме | 5-7 минут | 2-3 секунды | ~99% |
| Точность мэтчинга | 40-60% | 85-95% | +35-50% |
| Охват кандидатов | 20-30% | 100% | +70% |
| Предвзятость | Высокая | Контролируемая | Снижение |
| Качество рекомендаций | Субъективное | Объективное | Стандартизация |

---

## 1.2 Конкретные сценарии использования AI

### Сценарий 1: Соискатель загружает резюме

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Загрузка      │────▶│    AI Parser    │────▶│  Структурир.    │
│    резюме       │     │   (NLP/BERT)    │     │    данные       │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Рекомендации   │◀────│   AI Analyzer   │◀────│   Извлечение    │
│  по улучшению   │     │   (YandexGPT)   │     │    навыков      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**Что делает AI:**
1. Парсит резюме в любом формате (PDF, DOCX, TXT)
2. Извлекает структурированные данные: ФИО, контакты, навыки, опыт, образование
3. Классифицирует навыки по уровням (junior/middle/senior)
4. Определяет профессиональную область и специализацию
5. Генерирует рекомендации по улучшению резюме

### Сценарий 2: Работодатель создает вакансию

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Описание      │────▶│  AI Normalizer  │────▶│ Стандартизир.   │
│   вакансии      │     │                 │     │   требования    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Рекомендации   │◀────│   AI Advisor    │◀────│    Анализ       │
│   по вакансии   │     │   (YandexGPT)   │     │     рынка       │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**Что делает AI:**
1. Анализирует текст вакансии и извлекает требования
2. Разделяет требования на обязательные и желательные
3. Нормализует названия навыков (React.js → React, JS → JavaScript)
4. Предлагает адекватную зарплатную вилку на основе рынка
5. Указывает на потенциальные проблемы (нереалистичные требования)

### Сценарий 3: Свайп и мэтчинг

```
                    ┌─────────────────────────────────────┐
                    │         MATCHING ENGINE             │
                    │                                     │
┌──────────┐        │  ┌─────────┐      ┌─────────┐      │        ┌──────────┐
│  Резюме  │───────▶│  │ Навыки  │      │  Опыт   │      │◀───────│ Вакансия │
│ кандид.  │        │  │  Match  │      │  Match  │      │        │ работод. │
└──────────┘        │  └────┬────┘      └────┬────┘      │        └──────────┘
                    │       │                │           │
                    │       ▼                ▼           │
                    │  ┌─────────────────────────┐       │
                    │  │   Compatibility Score   │       │
                    │  │      (0-100%)           │       │
                    │  └───────────┬─────────────┘       │
                    │              │                     │
                    │              ▼                     │
                    │  ┌─────────────────────────┐       │
                    │  │   AI Explainer          │       │
                    │  │   (Почему мэтч?)        │       │
                    │  └─────────────────────────┘       │
                    └─────────────────────────────────────┘
```

**Что делает AI:**
1. Вычисляет семантическое сходство между резюме и вакансией
2. Учитывает множество факторов: навыки, опыт, образование, зарплата, локация
3. Генерирует понятное объяснение процента совместимости
4. Выделяет сильные стороны кандидата для данной вакансии
5. Указывает на пробелы (skills gap)

### Сценарий 4: После мэтча — AI-ассистент в чате

**Что делает AI:**
1. Предлагает шаблоны первых сообщений
2. Подсказывает вопросы для обсуждения
3. Анализирует тональность переписки
4. Предупреждает о потенциальных red flags

---

# Часть 2: Технические детали AI-модулей

## 2.1 Модуль парсинга резюме (Resume Parser)

### Архитектура

```python
class ResumeParser:
    """
    Многоступенчатый парсер резюме.

    Pipeline:
    1. Document Loader — загрузка PDF/DOCX/TXT
    2. Text Extractor — извлечение текста (PyMuPDF, python-docx)
    3. Section Detector — определение секций (NER + Rules)
    4. Entity Extractor — извлечение сущностей (BERT-NER)
    5. Skill Normalizer — нормализация навыков (Taxonomy + LLM)
    6. Structure Builder — построение JSON
    """

    def __init__(self):
        self.ner_model = load_bert_ner_model()  # Обученная ruBERT-NER
        self.skill_taxonomy = load_skill_taxonomy()  # Справочник навыков
        self.llm_client = YandexGPTClient()  # Для сложных случаев

    async def parse(self, document: bytes, filename: str) -> ParsedResume:
        # 1. Извлечение текста
        text = await self.extract_text(document, filename)

        # 2. Определение секций
        sections = await self.detect_sections(text)

        # 3. Извлечение сущностей через NER
        entities = await self.extract_entities(sections)

        # 4. Нормализация навыков
        normalized_skills = await self.normalize_skills(entities.skills)

        # 5. Валидация через LLM (для сложных случаев)
        if entities.confidence < 0.8:
            entities = await self.validate_with_llm(text, entities)

        return ParsedResume(
            personal_info=entities.personal,
            skills=normalized_skills,
            experience=entities.experience,
            education=entities.education,
            raw_text=text,
            confidence=entities.confidence
        )
```

### Named Entity Recognition (NER)

Используем дообученную модель **ruBERT** для извлечения сущностей:

| Сущность | Тег | Пример |
|----------|-----|--------|
| Имя | B-PER, I-PER | Иван Иванов |
| Организация | B-ORG, I-ORG | ООО "Яндекс" |
| Должность | B-POSITION | Senior Developer |
| Навык | B-SKILL | Python, React |
| Дата | B-DATE | 2020-2023 |
| Образование | B-EDU | МГУ, бакалавр |
| Город | B-LOC | Москва |

### Справочник навыков (Skills Taxonomy)

```json
{
  "programming_languages": {
    "python": {
      "aliases": ["питон", "пайтон", "py", "python3"],
      "category": "backend",
      "related": ["django", "fastapi", "flask"]
    },
    "javascript": {
      "aliases": ["js", "java script", "джаваскрипт", "ecmascript"],
      "category": "frontend",
      "related": ["react", "vue", "angular", "node.js"]
    }
  },
  "frameworks": {
    "react": {
      "aliases": ["react.js", "reactjs", "реакт"],
      "parent": "javascript",
      "level_indicators": {
        "junior": ["hooks", "components", "props"],
        "middle": ["redux", "context", "performance"],
        "senior": ["architecture", "testing", "ssr"]
      }
    }
  }
}
```

---

## 2.2 Модуль анализа вакансий (Vacancy Analyzer)

### Извлечение требований

```python
class VacancyAnalyzer:
    """
    Анализатор вакансий.

    Извлекает:
    - Обязательные требования (must-have)
    - Желательные требования (nice-to-have)
    - Условия работы
    - Red flags (нереалистичные требования)
    """

    async def analyze(self, vacancy_text: str) -> AnalyzedVacancy:
        # Используем YandexGPT для структурированного анализа
        prompt = self._build_analysis_prompt(vacancy_text)

        response = await self.llm.complete(
            prompt=prompt,
            temperature=0.1,  # Низкая температура для точности
            response_format="json"
        )

        requirements = self._parse_requirements(response)

        # Валидация через правила
        red_flags = self._detect_red_flags(requirements, vacancy_text)

        # Оценка конкурентности зарплаты
        salary_analysis = await self._analyze_salary(
            requirements.position,
            requirements.skills,
            requirements.location
        )

        return AnalyzedVacancy(
            requirements=requirements,
            red_flags=red_flags,
            salary_analysis=salary_analysis,
            normalized_skills=requirements.skills
        )
```

### Примеры извлеченных данных

**Входной текст вакансии:**
```
Ищем Senior Python Developer в команду Яндекс.Маркета.

Требования:
- Python 3+ (обязательно)
- FastAPI или Django (обязательно)
- PostgreSQL (обязательно)
- Redis (желательно)
- Kubernetes (будет плюсом)
- Опыт от 5 лет

Зарплата: от 350 000 до 500 000 ₽
Локация: Москва, гибрид
```

**Выход AI:**
```json
{
  "position": {
    "title": "Senior Python Developer",
    "level": "senior",
    "domain": "backend"
  },
  "requirements": {
    "must_have": [
      {"skill": "Python", "min_level": "senior", "years": 5},
      {"skill": "FastAPI", "min_level": "middle"},
      {"skill": "Django", "min_level": "middle"},
      {"skill": "PostgreSQL", "min_level": "middle"}
    ],
    "nice_to_have": [
      {"skill": "Redis"},
      {"skill": "Kubernetes"}
    ]
  },
  "salary": {
    "min": 350000,
    "max": 500000,
    "currency": "RUB",
    "market_percentile": 75
  },
  "location": {
    "city": "Москва",
    "remote_policy": "hybrid"
  },
  "red_flags": [],
  "recommendations": [
    "Указать конкретные задачи команды",
    "Добавить информацию о tech stack проекта"
  ]
}
```

---

## 2.3 Модуль мэтчинга (Matching Engine)

### Алгоритм расчета совместимости

Совместимость рассчитывается как взвешенная сумма нескольких компонентов:

```
Compatibility Score =
    w₁ × Skills_Match +
    w₂ × Experience_Match +
    w₃ × Education_Match +
    w₄ × Salary_Match +
    w₅ × Location_Match +
    w₆ × Semantic_Similarity
```

**Веса по умолчанию:**
| Компонент | Вес | Описание |
|-----------|-----|----------|
| Skills_Match | 0.35 | Совпадение навыков |
| Experience_Match | 0.20 | Соответствие опыта |
| Semantic_Similarity | 0.20 | Семантическая близость текстов |
| Salary_Match | 0.10 | Соответствие зарплатных ожиданий |
| Location_Match | 0.10 | Соответствие локации |
| Education_Match | 0.05 | Соответствие образования |

### Расчет Skills Match

```python
def calculate_skills_match(
    resume_skills: List[Skill],
    vacancy_requirements: Requirements
) -> float:
    """
    Расчет соответствия навыков.

    Используем Sentence-BERT для семантического сравнения
    + точное совпадение через таксономию
    """
    must_have_score = 0.0
    nice_to_have_score = 0.0

    # Must-have: строгая проверка
    for req in vacancy_requirements.must_have:
        match = find_best_skill_match(req.skill, resume_skills)
        if match:
            level_score = calculate_level_match(match.level, req.min_level)
            must_have_score += level_score
        else:
            # Семантический поиск похожих навыков
            semantic_match = semantic_skill_search(req.skill, resume_skills)
            must_have_score += semantic_match.score * 0.7  # Штраф за неточное совпадение

    must_have_score /= len(vacancy_requirements.must_have)

    # Nice-to-have: менее строгая проверка
    for req in vacancy_requirements.nice_to_have:
        match = find_best_skill_match(req.skill, resume_skills)
        if match:
            nice_to_have_score += 1.0

    if vacancy_requirements.nice_to_have:
        nice_to_have_score /= len(vacancy_requirements.nice_to_have)

    # Итоговый скор: must-have важнее
    return must_have_score * 0.8 + nice_to_have_score * 0.2
```

### Семантическая близость (Sentence-BERT)

```python
from sentence_transformers import SentenceTransformer

class SemanticMatcher:
    def __init__(self):
        # Используем многоязычную модель с хорошей поддержкой русского
        self.model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')

    def calculate_similarity(
        self,
        resume_text: str,
        vacancy_text: str
    ) -> float:
        """
        Косинусное сходство между эмбеддингами текстов.
        """
        resume_embedding = self.model.encode(resume_text)
        vacancy_embedding = self.model.encode(vacancy_text)

        similarity = cosine_similarity(
            resume_embedding.reshape(1, -1),
            vacancy_embedding.reshape(1, -1)
        )[0][0]

        return float(similarity)
```

### Генерация объяснения (Explainability)

```python
async def generate_match_explanation(
    resume: ParsedResume,
    vacancy: AnalyzedVacancy,
    match_result: MatchResult
) -> str:
    """
    Генерация человекопонятного объяснения мэтча.
    """
    prompt = f"""
    Ты — AI-рекрутер платформы Delaem. Объясни, почему кандидат
    подходит/не подходит на вакансию.

    КАНДИДАТ:
    - Должность: {resume.desired_position}
    - Навыки: {', '.join(resume.skills)}
    - Опыт: {resume.experience_years} лет

    ВАКАНСИЯ:
    - Позиция: {vacancy.position}
    - Требования: {vacancy.requirements}

    РЕЗУЛЬТАТ АНАЛИЗА:
    - Совместимость: {match_result.score}%
    - Совпавшие навыки: {match_result.matched_skills}
    - Недостающие навыки: {match_result.missing_skills}

    Напиши краткое (2-3 предложения) объяснение для кандидата,
    почему он подходит или не подходит. Будь конструктивен.
    """

    return await self.llm.complete(prompt, max_tokens=200)
```

**Пример выхода:**
```
Вы отлично подходите на позицию Senior Python Developer (87% совместимости).
Ваш опыт работы с FastAPI и PostgreSQL полностью соответствует требованиям.
Рекомендуем изучить Kubernetes — это повысит ваши шансы и откроет
дополнительные возможности в команде.
```

---

## 2.4 Модуль рекомендаций (Recommendation Engine)

### Рекомендации для соискателей

```python
class CandidateRecommendations:
    """
    Персонализированные рекомендации для кандидатов.
    """

    async def generate_recommendations(
        self,
        resume: ParsedResume,
        market_data: MarketData
    ) -> List[Recommendation]:
        recommendations = []

        # 1. Анализ навыков относительно рынка
        skill_gaps = await self._analyze_skill_gaps(
            resume.skills,
            resume.desired_position,
            market_data
        )

        for gap in skill_gaps[:3]:  # Топ-3 важных навыка
            recommendations.append(Recommendation(
                type="skill",
                priority="high" if gap.demand > 0.7 else "medium",
                title=f"Изучите {gap.skill}",
                description=f"{gap.skill} требуется в {gap.demand*100:.0f}% вакансий "
                           f"для позиции {resume.desired_position}",
                resources=gap.learning_resources
            ))

        # 2. Анализ резюме
        resume_issues = await self._analyze_resume_quality(resume)
        for issue in resume_issues:
            recommendations.append(Recommendation(
                type="resume",
                priority=issue.severity,
                title=issue.title,
                description=issue.suggestion
            ))

        # 3. Зарплатные ожидания
        salary_analysis = await self._analyze_salary_expectations(
            resume.desired_salary,
            resume.skills,
            resume.experience_years,
            market_data
        )

        if salary_analysis.adjustment_needed:
            recommendations.append(Recommendation(
                type="salary",
                priority="medium",
                title="Скорректируйте зарплатные ожидания",
                description=salary_analysis.suggestion
            ))

        return recommendations
```

### Рекомендации для работодателей

```python
class EmployerRecommendations:
    """
    Рекомендации для работодателей по улучшению вакансий.
    """

    async def analyze_vacancy_performance(
        self,
        vacancy: Vacancy,
        metrics: VacancyMetrics
    ) -> VacancyAnalysis:

        analysis = VacancyAnalysis()

        # 1. Анализ отклика
        if metrics.response_rate < 0.02:  # Менее 2% откликов
            analysis.add_issue(
                "Низкий отклик",
                "Вакансия получает мало откликов. Возможные причины: "
                "завышенные требования, низкая зарплата, неясное описание."
            )

        # 2. Анализ требований через LLM
        requirements_analysis = await self._analyze_requirements(vacancy)

        if requirements_analysis.unrealistic_combinations:
            analysis.add_issue(
                "Нереалистичные требования",
                f"Комбинация {requirements_analysis.unrealistic_combinations} "
                f"встречается редко на рынке. Рекомендуем пересмотреть."
            )

        # 3. Сравнение с рынком
        market_comparison = await self._compare_with_market(vacancy)

        if market_comparison.salary_percentile < 25:
            analysis.add_suggestion(
                "Повысьте зарплату",
                f"Ваше предложение ({vacancy.salary_max:,} ₽) ниже рынка. "
                f"Медиана для данной позиции: {market_comparison.median_salary:,} ₽"
            )

        return analysis
```

---

# Часть 3: Российские AI-провайдеры

## 3.1 YandexGPT (Рекомендуемый)

### Почему YandexGPT?

1. **Отличное понимание русского языка** — натренирован на русскоязычных данных
2. **Соответствие 152-ФЗ** — данные не покидают территорию РФ
3. **Высокая производительность** — до 100 RPS на аккаунт
4. **Гибкое ценообразование** — от 0.4₽ за 1000 токенов

### Доступные модели (2025)

| Модель | Контекст | Использование | Цена/1K токенов |
|--------|----------|---------------|-----------------|
| YandexGPT Lite | 8K | Быстрые задачи, парсинг | 0.4 ₽ |
| YandexGPT Pro | 32K | Сложный анализ, длинные документы | 2.0 ₽ |
| YandexGPT Pro RC | 32K | Код, структурированные данные | 2.5 ₽ |

### Интеграция

```python
import aiohttp
from typing import Optional

class YandexGPTClient:
    def __init__(self, api_key: str, folder_id: str):
        self.api_key = api_key
        self.folder_id = folder_id
        self.base_url = "https://llm.api.cloud.yandex.net/foundationModels/v1"

    async def complete(
        self,
        prompt: str,
        model: str = "yandexgpt-lite",
        temperature: float = 0.3,
        max_tokens: int = 2000,
        response_format: Optional[str] = None
    ) -> str:
        """
        Асинхронный вызов YandexGPT.
        """
        async with aiohttp.ClientSession() as session:
            payload = {
                "modelUri": f"gpt://{self.folder_id}/{model}",
                "completionOptions": {
                    "stream": False,
                    "temperature": temperature,
                    "maxTokens": str(max_tokens)
                },
                "messages": [
                    {"role": "user", "text": prompt}
                ]
            }

            headers = {
                "Authorization": f"Api-Key {self.api_key}",
                "x-folder-id": self.folder_id,
                "Content-Type": "application/json"
            }

            async with session.post(
                f"{self.base_url}/completion",
                json=payload,
                headers=headers
            ) as response:
                result = await response.json()
                return result["result"]["alternatives"][0]["message"]["text"]

    async def embed(self, text: str) -> list[float]:
        """
        Получение эмбеддинга текста для семантического поиска.
        """
        async with aiohttp.ClientSession() as session:
            payload = {
                "modelUri": f"emb://{self.folder_id}/text-search-doc/latest",
                "text": text
            }

            async with session.post(
                f"{self.base_url}/embedding",
                json=payload,
                headers={"Authorization": f"Api-Key {self.api_key}"}
            ) as response:
                result = await response.json()
                return result["embedding"]
```

### Промпты для HR-задач

#### Парсинг резюме

```python
RESUME_PARSING_PROMPT = """
Ты — AI-система для парсинга резюме. Проанализируй текст резюме и извлеки
структурированные данные в формате JSON.

РЕЗЮМЕ:
{resume_text}

Верни JSON со следующей структурой:
{{
  "personal": {{
    "name": "Полное имя",
    "email": "email или null",
    "phone": "телефон или null",
    "city": "город или null",
    "telegram": "telegram или null"
  }},
  "summary": "Краткое описание кандидата (1-2 предложения)",
  "desired_position": "Желаемая должность",
  "desired_salary": число или null,
  "skills": [
    {{"name": "Название навыка", "level": "junior/middle/senior/expert", "years": число или null}}
  ],
  "experience": [
    {{
      "company": "Название компании",
      "position": "Должность",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM или present",
      "description": "Краткое описание",
      "achievements": ["достижение1", "достижение2"]
    }}
  ],
  "education": [
    {{
      "institution": "Учебное заведение",
      "degree": "Степень",
      "field": "Специальность",
      "year": число
    }}
  ],
  "languages": [
    {{"language": "Язык", "level": "A1/A2/B1/B2/C1/C2/native"}}
  ],
  "certifications": ["сертификат1", "сертификат2"]
}}

Важно:
- Если информация отсутствует, используй null
- Уровень навыков определяй по контексту (опыт работы, проекты)
- Даты приводи к формату YYYY-MM
"""
```

#### Анализ совместимости

```python
MATCHING_ANALYSIS_PROMPT = """
Ты — AI-рекрутер платформы Delaem. Проанализируй соответствие кандидата вакансии.

ПРОФИЛЬ КАНДИДАТА:
- Желаемая позиция: {candidate_position}
- Опыт работы: {experience_years} лет
- Ключевые навыки: {skills}
- Зарплатные ожидания: {salary_expectation}
- Город: {city}

ТРЕБОВАНИЯ ВАКАНСИИ:
- Позиция: {vacancy_position}
- Обязательные навыки: {must_have}
- Желательные навыки: {nice_to_have}
- Требуемый опыт: {required_experience} лет
- Зарплатная вилка: {salary_range}
- Формат работы: {work_format}

Оцени совместимость и верни JSON:
{{
  "compatibility_score": число от 0 до 100,
  "verdict": "strong_match" | "good_match" | "partial_match" | "weak_match",
  "strengths": ["сильная сторона 1", "сильная сторона 2"],
  "gaps": ["пробел 1", "пробел 2"],
  "salary_match": true | false,
  "location_match": true | false,
  "recommendation_for_candidate": "Краткая рекомендация для кандидата",
  "recommendation_for_employer": "Краткая рекомендация для работодателя",
  "interview_questions": ["вопрос 1", "вопрос 2", "вопрос 3"]
}}
"""
```

---

## 3.2 GigaChat (Сбер)

### Особенности

- Высокое качество генерации на русском языке
- Multimodal: поддержка изображений
- API совместим с OpenAI

### Интеграция

```python
from gigachat import GigaChat
from gigachat.models import Chat, Messages, MessagesRole

class GigaChatClient:
    def __init__(self, credentials: str):
        self.credentials = credentials

    async def complete(self, prompt: str, temperature: float = 0.3) -> str:
        with GigaChat(credentials=self.credentials, verify_ssl_certs=False) as giga:
            response = giga.chat(Chat(
                messages=[
                    Messages(role=MessagesRole.USER, content=prompt)
                ],
                temperature=temperature
            ))
            return response.choices[0].message.content
```

---

## 3.3 ruBERT для NER (Open Source)

### Использование для извлечения сущностей

```python
from transformers import AutoTokenizer, AutoModelForTokenClassification
import torch

class RuBERTNER:
    def __init__(self):
        model_name = "DeepPavlov/rubert-base-cased-conversational"
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForTokenClassification.from_pretrained(
            "path/to/finetuned/resume-ner"  # Дообученная модель
        )

    def extract_entities(self, text: str) -> dict:
        inputs = self.tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=512
        )

        with torch.no_grad():
            outputs = self.model(**inputs)

        predictions = torch.argmax(outputs.logits, dim=2)
        tokens = self.tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])

        entities = self._decode_entities(tokens, predictions[0])
        return entities
```

---

# Часть 4: Этика и безопасность AI

## 4.1 Борьба с предвзятостью (Bias Mitigation)

### Известные проблемы

Исследования показывают, что AI-системы рекрутинга могут:
- Предпочитать резюме с "мужскими" именами (Amazon, 2018)
- Занижать оценку кандидатам из определенных регионов
- Отдавать предпочтение выпускникам "престижных" вузов

### Наш подход к устранению bias

```python
class FairMatchingEngine:
    """
    Matching engine с механизмами устранения предвзятости.
    """

    def __init__(self):
        self.bias_detector = BiasDetector()
        self.fairness_metrics = FairnessMetrics()

    async def calculate_fair_score(
        self,
        resume: ParsedResume,
        vacancy: AnalyzedVacancy
    ) -> MatchResult:
        # 1. Анонимизация перед скорингом
        anonymized_resume = self._anonymize(resume)

        # 2. Базовый расчет совместимости
        base_score = await self._calculate_base_score(
            anonymized_resume,
            vacancy
        )

        # 3. Проверка на bias
        bias_check = await self.bias_detector.check(
            resume=resume,
            vacancy=vacancy,
            score=base_score
        )

        if bias_check.potential_bias_detected:
            # Пересчет с учетом выявленного bias
            base_score = await self._recalculate_without_bias(
                resume, vacancy, bias_check.bias_factors
            )

        return MatchResult(
            score=base_score,
            fairness_certified=True,
            bias_check=bias_check
        )

    def _anonymize(self, resume: ParsedResume) -> AnonymizedResume:
        """
        Удаление информации, которая может вызвать bias.
        """
        return AnonymizedResume(
            skills=resume.skills,
            experience_years=resume.experience_years,
            experience_descriptions=[
                self._anonymize_text(exp.description)
                for exp in resume.experience
            ],
            education_level=resume.education[0].degree if resume.education else None,
            # Убираем: имя, пол, возраст, фото, название вуза, компании
        )
```

### Регулярный аудит

```python
class BiasAudit:
    """
    Регулярный аудит AI-системы на предвзятость.
    """

    async def run_weekly_audit(self) -> AuditReport:
        report = AuditReport()

        # 1. Demographic parity
        # Проверяем, что процент положительных решений одинаков
        # для разных демографических групп

        matches = await self.db.get_matches_last_week()

        by_gender = self._group_by_inferred_gender(matches)
        gender_parity = self._calculate_demographic_parity(by_gender)

        report.add_metric("gender_parity", gender_parity)

        if gender_parity < 0.8:  # 80% rule
            report.add_alert(
                "Potential gender bias detected",
                f"Gender parity: {gender_parity:.2f}"
            )

        # 2. Проверка по регионам
        by_region = self._group_by_region(matches)
        region_parity = self._calculate_demographic_parity(by_region)

        report.add_metric("region_parity", region_parity)

        return report
```

---

## 4.2 Прозрачность и объяснимость

### Explainable AI (XAI)

Каждое решение AI должно быть объяснимым:

```python
class ExplainableMatching:
    """
    Генерация объяснений для решений AI.
    """

    async def explain_match(
        self,
        resume: ParsedResume,
        vacancy: AnalyzedVacancy,
        match_result: MatchResult
    ) -> MatchExplanation:

        # 1. Feature importance
        feature_importance = self._calculate_feature_importance(
            resume, vacancy, match_result
        )

        # 2. Детальная разбивка скора
        score_breakdown = {
            "skills_match": {
                "score": match_result.skills_score,
                "weight": 0.35,
                "contribution": match_result.skills_score * 0.35,
                "details": {
                    "matched": match_result.matched_skills,
                    "missing": match_result.missing_skills,
                    "extra": match_result.extra_skills
                }
            },
            "experience_match": {
                "score": match_result.experience_score,
                "weight": 0.20,
                "contribution": match_result.experience_score * 0.20,
                "details": {
                    "required": vacancy.required_experience,
                    "actual": resume.experience_years
                }
            },
            # ... другие компоненты
        }

        # 3. Человекопонятное объяснение через LLM
        human_explanation = await self._generate_human_explanation(
            feature_importance,
            score_breakdown
        )

        return MatchExplanation(
            overall_score=match_result.score,
            score_breakdown=score_breakdown,
            feature_importance=feature_importance,
            human_readable=human_explanation,
            confidence=match_result.confidence
        )
```

---

## 4.3 Соответствие законодательству

### 152-ФЗ (Персональные данные)

| Требование | Наша реализация |
|------------|-----------------|
| Хранение в РФ | Все данные на серверах Yandex Cloud (Москва) |
| Согласие на обработку | Явное согласие при регистрации |
| Право на удаление | Кнопка "Удалить данные" в профиле |
| Минимизация данных | Храним только необходимое для сервиса |
| Шифрование | AES-256 для данных at rest, TLS 1.3 для transit |

### GDPR-like принципы

```python
class DataPrivacy:
    """
    Управление приватностью данных.
    """

    async def anonymize_for_ai(self, resume: Resume) -> AnonymizedResume:
        """
        Анонимизация данных перед отправкой в LLM.

        Удаляем:
        - ФИО
        - Контактные данные
        - Конкретные названия компаний (заменяем на "Крупная IT-компания")
        - Возраст
        """
        return AnonymizedResume(
            summary=self._anonymize_text(resume.summary),
            skills=resume.skills,
            experience=[
                ExperienceAnonymized(
                    position=exp.position,
                    company_type=self._categorize_company(exp.company),
                    duration_months=exp.duration,
                    description=self._anonymize_text(exp.description)
                )
                for exp in resume.experience
            ],
            education=[
                EducationAnonymized(
                    degree=edu.degree,
                    field=edu.field,
                    institution_type=self._categorize_institution(edu.institution)
                )
                for edu in resume.education
            ]
        )

    async def handle_deletion_request(self, user_id: int):
        """
        Обработка запроса на удаление данных (право на забвение).
        """
        # 1. Удаление из основной БД
        await self.db.delete_user_data(user_id)

        # 2. Удаление из кэша AI
        await self.ai_cache.invalidate_user(user_id)

        # 3. Удаление из поискового индекса
        await self.search_index.remove_user(user_id)

        # 4. Логирование для аудита
        await self.audit_log.record_deletion(user_id)
```

---

# Часть 5: Метрики и мониторинг

## 5.1 Метрики качества AI

```python
class AIMetrics:
    """
    Метрики для оценки качества AI-системы.
    """

    # Parsing metrics
    parsing_accuracy = Gauge(
        'ai_parsing_accuracy',
        'Accuracy of resume parsing',
        ['field']  # name, skills, experience, etc.
    )

    # Matching metrics
    match_precision = Gauge(
        'ai_match_precision',
        'Precision of matching (accepted matches / total positive predictions)'
    )

    match_recall = Gauge(
        'ai_match_recall',
        'Recall of matching (accepted matches / total actual matches)'
    )

    # User satisfaction
    user_feedback_score = Histogram(
        'ai_user_feedback',
        'User feedback on AI recommendations',
        buckets=[1, 2, 3, 4, 5]
    )

    # Latency
    ai_latency = Histogram(
        'ai_request_latency_seconds',
        'Latency of AI requests',
        ['operation'],  # parsing, matching, recommendation
        buckets=[0.1, 0.5, 1.0, 2.0, 5.0, 10.0]
    )

    # Cost
    ai_tokens_used = Counter(
        'ai_tokens_total',
        'Total tokens used',
        ['model', 'operation']
    )
```

## 5.2 A/B тестирование

```python
class ABTestingFramework:
    """
    A/B тестирование AI-моделей и промптов.
    """

    async def run_experiment(
        self,
        experiment_name: str,
        variants: List[Variant],
        traffic_split: List[float],
        metrics: List[str]
    ) -> ExperimentResult:
        """
        Запуск A/B эксперимента.

        Пример: сравнение разных промптов для парсинга резюме
        """
        results = {}

        for variant, traffic in zip(variants, traffic_split):
            # Направляем часть трафика на вариант
            segment = await self._get_user_segment(traffic)

            # Собираем метрики
            variant_metrics = await self._collect_metrics(
                variant,
                segment,
                metrics
            )

            results[variant.name] = variant_metrics

        # Статистический анализ
        winner = self._determine_winner(results, metrics)

        return ExperimentResult(
            experiment_name=experiment_name,
            results=results,
            winner=winner,
            confidence=winner.statistical_significance
        )
```

---

# Часть 6: План внедрения

## Этап 1: MVP (2-3 недели)

- [ ] Базовая интеграция YandexGPT API
- [ ] Простой парсинг резюме (основные поля)
- [ ] Базовый matching (навыки + опыт)
- [ ] Генерация объяснений для мэтчей

## Этап 2: Улучшение качества (3-4 недели)

- [ ] NER-модель для точного парсинга (ruBERT)
- [ ] Skills taxonomy (5000+ навыков)
- [ ] Семантический matching (Sentence-BERT)
- [ ] Рекомендации для кандидатов

## Этап 3: Продвинутые фичи (4-6 недель)

- [ ] Рекомендации для работодателей
- [ ] Bias detection и mitigation
- [ ] A/B тестирование промптов
- [ ] Мониторинг и алерты

## Этап 4: Масштабирование (ongoing)

- [ ] Кэширование эмбеддингов
- [ ] Batch processing
- [ ] Fine-tuning на наших данных
- [ ] Мультимодальность (фото, видео-резюме)

---

# Часть 7: Оценка стоимости

## Расчет для 10,000 активных пользователей

| Операция | Частота | Токены/операция | Стоимость/мес |
|----------|---------|-----------------|---------------|
| Парсинг резюме | 1000/мес | ~2000 | ~800 ₽ |
| Анализ вакансий | 500/мес | ~1500 | ~300 ₽ |
| Matching (на свайп) | 50,000/мес | ~500 | ~10,000 ₽ |
| Генерация рекомендаций | 5000/мес | ~800 | ~1,600 ₽ |
| **Итого YandexGPT** | | | **~13,000 ₽** |
| Sentence-BERT (self-hosted) | - | - | ~5,000 ₽ (GPU) |
| **Общий бюджет AI** | | | **~18,000 ₽/мес** |

---

## Источники и ссылки

### Научные статьи
- [AI-Powered Resume Screening Using NLP and ML](https://www.researchgate.net/publication/398895882)
- [Explainable AI in Talent Recruitment](https://www.tandfonline.com/doi/full/10.1080/23311975.2025.2570881)
- [Fairness in AI-Driven Recruitment](https://arxiv.org/html/2405.19699v3)
- [ConFit v2: Resume-Job Matching](https://arxiv.org/html/2502.12361v1)

### Российские AI-провайдеры
- [YandexGPT Documentation](https://yandex.cloud/en/services/yandexgpt)
- [GigaChat API](https://developers.sber.ru/portal/products/gigachat)
- [All YandexGPT Models 2025](https://www.datastudios.org/post/all-yandexgpt-models-available-in-2025)

### Этика AI в рекрутинге
- [The Ethics of AI in Recruiting](https://mitratech.com/resource-hub/blog/the-ethics-of-ai-in-recruiting-bias-privacy-and-the-future-of-hiring/)
- [New Research on AI and Fairness in Hiring - HBR](https://hbr.org/2025/12/new-research-on-ai-and-fairness-in-hiring)
- [AI Bias in HRM Systems](https://www.sciencedirect.com/science/article/pii/S2590291125008113)

---

*Последнее обновление: Январь 2026*
