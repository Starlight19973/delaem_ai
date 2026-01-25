# Техническая документация: Изменение шрифтов проекта

## Цель

Заменить стандартные шрифты на шрифты в стиле Apple (San Francisco) для современного, чистого внешнего вида.

---

## Анализ шрифтов Apple

### San Francisco (SF Pro)
- **Используется:** macOS, iOS, watchOS
- **Особенности:** Геометричный, чистый, отличная читаемость на экранах
- **Лицензия:** Проприетарная (только для Apple платформ)
- **Вывод:** ❌ Нельзя использовать на веб-сайтах

### Альтернативы

| Шрифт | Похожесть на SF | Лицензия | Рекомендация |
|-------|-----------------|----------|--------------|
| **Inter** | 95% | Open Font License | ✅ Лучший выбор |
| Plus Jakarta Sans | 85% | Open Font License | Хорошо |
| Nunito Sans | 70% | Open Font License | Приемлемо |
| Roboto | 60% | Apache 2.0 | Слишком "Google" |

---

## Выбранное решение: Inter

### Почему Inter?

1. **Создан для экранов** — оптимизирован для UI/UX
2. **Похож на SF Pro** — геометричные формы, чистые линии
3. **Переменный шрифт** — один файл для всех начертаний (100-900)
4. **Отличная кириллица** — полная поддержка русского языка
5. **Бесплатный** — Open Font License
6. **Популярный** — используется GitHub, Figma, Linear, Notion

### Характеристики Inter:
- **Дизайнер:** Rasmus Andersson
- **Начертания:** Thin (100) — Black (900)
- **Стили:** Normal, Italic
- **Поддержка:** Latin, Cyrillic, Greek, Vietnamese

---

## План реализации

### Этап 1: Подключение шрифта

**Вариант A: Google Fonts (рекомендуется)**
```html
<!-- frontend/index.html -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
```

**Вариант B: Локальные файлы (для production)**
```bash
# Скачать с https://rsms.me/inter/
frontend/
└── src/
    └── assets/
        └── fonts/
            ├── Inter-Regular.woff2
            ├── Inter-Medium.woff2
            ├── Inter-SemiBold.woff2
            ├── Inter-Bold.woff2
            └── Inter-ExtraBold.woff2
```

### Этап 2: Настройка Tailwind CSS

```javascript
// frontend/tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontWeight: {
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },
    },
  },
}
```

### Этап 3: Глобальные стили

```css
/* frontend/src/styles/globals.css */

/* Подключение Inter (если локально) */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('/fonts/Inter-Variable.woff2') format('woff2');
}

/* Базовые настройки */
html {
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

body {
  font-size: 16px;
  line-height: 1.5;
  font-weight: 400;
  letter-spacing: -0.011em; /* Как у Apple */
}

/* Заголовки в стиле Apple */
h1, h2, h3, h4, h5, h6 {
  font-weight: 600;
  letter-spacing: -0.022em;
  line-height: 1.2;
}

h1 { font-size: 2.5rem; font-weight: 700; }
h2 { font-size: 2rem; font-weight: 600; }
h3 { font-size: 1.5rem; font-weight: 600; }
h4 { font-size: 1.25rem; font-weight: 600; }

/* Мелкий текст */
.text-sm {
  letter-spacing: -0.006em;
}

/* Кнопки */
button, .btn {
  font-weight: 500;
  letter-spacing: -0.011em;
}
```

### Этап 4: Оптимизация производительности

```html
<!-- Preload критичных начертаний -->
<link rel="preload" href="https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2" as="font" type="font/woff2" crossorigin>
```

```css
/* font-display: swap для быстрой загрузки */
@font-face {
  font-family: 'Inter';
  font-display: swap; /* Показать fallback пока грузится */
}
```

---

## Файлы для изменения

| Файл | Изменение |
|------|-----------|
| `frontend/index.html` | Подключение Google Fonts |
| `frontend/tailwind.config.js` | Настройка fontFamily |
| `frontend/src/styles/globals.css` | Глобальные стили шрифтов |
| `frontend/src/components/ui/*.tsx` | Проверка классов шрифтов |

---

## Типографика в стиле Apple

### Размеры (рекомендуемые)

| Элемент | Размер | Вес | Letter-spacing |
|---------|--------|-----|----------------|
| Hero заголовок | 48-64px | 700 | -0.025em |
| H1 | 32-40px | 700 | -0.022em |
| H2 | 24-28px | 600 | -0.020em |
| H3 | 20-24px | 600 | -0.017em |
| Body | 16-17px | 400 | -0.011em |
| Small | 14px | 400 | -0.006em |
| Caption | 12px | 500 | 0em |

### Цвета текста (для тёмной темы)

```css
:root {
  --text-primary: #ffffff;      /* Основной */
  --text-secondary: #a1a1aa;    /* Вторичный (dark-300) */
  --text-tertiary: #71717a;     /* Третичный (dark-400) */
  --text-muted: #52525b;        /* Приглушённый */
}
```

---

## Тестирование

### Чек-лист после изменений:

- [ ] Шрифт загружается корректно
- [ ] Кириллица отображается правильно
- [ ] Все начертания работают (400, 500, 600, 700)
- [ ] Нет FOUT (Flash of Unstyled Text)
- [ ] Мобильная версия читабельна
- [ ] Lighthouse Performance > 90

### Браузеры для тестирования:
- Chrome (Windows, Mac)
- Safari (Mac, iOS)
- Firefox
- Edge

---

## Сравнение: До и После

### До (системные шрифты):
```css
font-family: system-ui, -apple-system, sans-serif;
```
- Разный вид на разных ОС
- Нет контроля над начертаниями

### После (Inter):
```css
font-family: 'Inter', system-ui, sans-serif;
```
- Единообразный вид везде
- Полный контроль над типографикой
- Стиль Apple

---

## Результат

После реализации проект получит:

1. ✅ Современный, чистый внешний вид как у Apple
2. ✅ Отличная читаемость на всех устройствах
3. ✅ Единообразие на всех платформах
4. ✅ Профессиональная типографика
5. ✅ Полная поддержка русского языка
