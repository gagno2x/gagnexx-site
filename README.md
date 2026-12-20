# GAGNEXX — сайт

Публичный сайт Discord-бота GAGNEXX: главная с графом модулей (3D и 2D), каталог команд, интерактивные демо и документация. RU и EN, тёмная и светлая темы, свои акценты.

Стек: TypeScript, React 19, React Router 7, Vite 8, React Three Fiber (3D грузится отдельным чанком только когда показывается). Все публичные страницы пререндерятся в статический HTML на обоих языках.

## Запуск

```bash
npm install
npm run dev        # разработка: http://localhost:5173
npm run check      # проверка типов + линтер + сборка с пререндером
npm run preview    # готовый dist/ как на хостинге: http://localhost:4173
```

Сборка кладёт всё в `dist/` (8 страниц + `404.html`). Это обычная статика: подойдёт Vercel, Netlify, Cloudflare Pages или GitHub Pages. Для Vercel: Framework preset «Other», build `npm run build`, output `dist`.

Когда будет адрес сайта, собирай с ним, чтобы появились canonical-ссылки и абсолютная картинка превью для Discord:

```bash
SITE_URL=https://твой-адрес npm run build
```

## Публикация на GitHub Pages

Сайт живёт по адресу https://gagno2x.github.io/gagnexx-site/ и публикуется из ветки `gh-pages`:

```bash
npm run build:pages          # сборка с префиксом /gagnexx-site/ и адресом для превью
```

Содержимое `dist/` кладётся в ветку `gh-pages`. В настройках репозитория: Settings → Pages → Source: Deploy from a branch → `gh-pages` / `(root)`.

## Где что лежит

- `src/data/site.ts` — версия, число команд и модулей, ссылки (приглашение, поддержка, репозиторий, политика, условия).
- `src/data/modules.ts` — 15 модулей и связи графа. `link` значит, что модули обмениваются данными в боте, `scenario` значит, что их просто часто используют вместе.
- `src/data/commands.ts` — каталог команд. Права указаны только там, где их проверку подтверждает код бота.
- `src/i18n/strings.ts` — все тексты интерфейса на RU и EN.
- `public/theme.js` — токены оформления (темы, пресеты, свой HEX, проверка контраста). Его же цвета читает 3D-сцена.
- `src/graph/` — граф: `Scene3D.tsx` (3D), `Graph2D.tsx` (2D-фолбэк), `NodeCard.tsx`.
- `src/demos/` — шесть демо-сценариев на локальных данных.

## Обновление команд

Сайт хранится отдельно от бота и не импортирует его код. Чтобы сверить каталог с реальным реестром:

```bash
cd ../gagnexx && npm run build
node ../gagnexx-site/scripts/extract-commands.mjs > ../gagnexx-site/src/data/commands.generated.json
```

Скрипту не нужен токен, и он не подключается к Discord. Сравни JSON с `src/data/commands.ts`, обнови записи и `commandCount` в `site.ts`.

## Глубокие ссылки

- `/?module=tickets` — открыть модуль в графе.
- `/commands?module=giveaways&q=reroll`, `/commands#cmd-confess` — фильтр, поиск, конкретная команда.
- `/demo?scenario=voice` — сценарий демо (`giveaway`, `tickets`, `voice`, `levels`, `fun`, `setup`).
- `?graph=2d` или `?graph=3d` — принудительный вид графа.
- Английская версия: те же пути с префиксом `/en`.

## Безопасность

Сайт не получает токен бота и ничего не читает из `.env`. В коде есть только публичный ID приложения и ссылка-приглашение.

## Что ещё заполнить в `src/data/site.ts`

- `supportUrl` — сервер поддержки.
- `repoUrl` — публичный репозиторий, если он будет.
- `privacyUrl`, `termsUrl` — публичные ссылки на PRIVACY.md и TERMS.md (они же нужны в Developer Portal).
- `siteUrl` / `SITE_URL` — адрес сайта.

Пока ссылки нет, сайт показывает «пока недоступно».
