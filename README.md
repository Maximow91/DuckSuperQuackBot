# DuckSuperQuackBot 🦆

Telegram-бот на Node.js и Hono. Показывает погоду, пересчитывает суммы между валютами, присылает фото уток и собак и шутки, переводит с русского на английский. Апдейты приходят через вебхук. Бот работает на [Render](https://render.com/).

## Команды

| Команда | Что делает | Откуда данные |
|---|---|---|
| `/start` | приветствие по имени и примеры команд | - |
| `/weather <город>` | погода сейчас: местное время, описание, температура и ощущаемая температура, ветер, влажность | [WeatherAPI.com](https://www.weatherapi.com/) |
| `/convert <сумма> <из валюты> <в валюту>` | пересчёт суммы по текущему курсу с датой курса | [Frankfurter](https://frankfurter.dev/) |
| `/duck` ⭐ | случайное фото утки | [random-d.uk](https://random-d.uk/) |
| `/joke [категория]` | случайная безопасная шутка на английском; категории: Misc, Programming, Pun, Spooky, Christmas | [JokeAPI](https://v2.jokeapi.dev/) |
| `/dog` | случайное фото собаки | [Dog CEO](https://dog.ceo/dog-api/) |
| `/translate <текст>` | перевод с русского на английский, до 500 символов, переносы строк сохраняются | [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/), модель Mistral Small 3.1 |

На некорректный ввод и сбой внешнего сервиса бот отвечает понятным сообщением.

## Пример диалога

![Диалог с ботом: /start, /weather, /convert и /duck](docs/screenshots/dialog.png)

## ⭐ Дополнительная команда: /duck

`/duck` присылает случайное фото утки из бесплатного API random-d.uk, ключ не нужен. Вместо прокрастинации - смотри на уток.

## Как запустить локально

Нужны Node.js 20+, [pnpm](https://pnpm.io/) и [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).

1. Установить зависимости:

   ```bash
   pnpm install
   ```

2. Скопировать шаблон переменных окружения и заполнить значения: токен от @BotFather, секрет вебхука, ключ WeatherAPI.com, идентификатор аккаунта и API-токен Cloudflare Workers AI. Пояснения к каждой переменной — в `.env.example`. Файлы `.env` и `.env.local` в `.gitignore`.

   ```bash
   cp .env.example .env.local
   ```

3. Запустить туннель и скопировать его адрес `https://....trycloudflare.com`:

   ```bash
   pnpm run tunnel
   ```

4. Вписать адрес туннеля в `PUBLIC_URL` в `.env.local` и во втором терминале запустить бота:

   ```bash
   pnpm start
   ```

   В консоли должно появиться `setWebhook: { ok: true, ... }`. Если какой-то переменной нет, бот сразу остановится и напишет, какой. Адрес туннеля меняется при каждом запуске: его нужно снова вписать в `PUBLIC_URL` и перезапустить бота.

> У Telegram один вебхук на бота: локальный запуск забирает вебхук у сервиса на Render. Чтобы вернуть его, перезапустите сервис на Render.

## Деплой

Бот развёрнут на Render как web service по Blueprint [render.yaml](render.yaml): https://duck-super-quack-bot.onrender.com

- Деплой запускается автоматически при push в ветку, к которой подключён Blueprint. Изменения только в документации (`docs/`, `*.md`, `.claude/`, `.env.example`, `.gitignore`) деплой не запускают.
- Секреты лежат в Secret File `.env` на Render, в репозитории их нет. `PUBLIC_URL` там — адрес сервиса на Render.
- [`GET /health`](https://duck-super-quack-bot.onrender.com/health) отвечает `200 {"status":"ok"}`: так видно, что сервис запущен. По этому адресу Render проверяет сервис.

## Архитектура

Код лежит в `src/`. Три слоя, зависимости идут сверху вниз: `presentation → application → adapters`. Единственное временное исключение: use case импортирует свой presenter из presentation, чтобы получить текст ответа. Исключение уйдёт с введением инверсии зависимостей.

- `presentation/` принимает вебхук и `GET /health`, разбирает команду и аргументы в значения нужных типов и выбирает use case; presenter'ы формируют тексты ответов;
- `application/` проверяет бизнес-правила, выполняет сценарий и отправляет ответ, текст берёт у своего presenter'а;
- `adapters/` ходит во внешние API.

C4-диаграммы в формате PlantUML лежат в [docs/c4](docs/c4):

- [Context](docs/c4/1-context.puml)
- [Container](docs/c4/2-container.puml)
- Component: [обзор](docs/c4/3-component.puml) и срезы по сценариям — [/convert](docs/c4/3-component-convert.puml), [/weather](docs/c4/3-component-weather.puml), [/duck](docs/c4/3-component-duck.puml), [/joke](docs/c4/3-component-joke.puml), [/dog](docs/c4/3-component-dog.puml), [/translate](docs/c4/3-component-translate.puml), [/start и ответ по умолчанию](docs/c4/3-component-simple-replies.puml)
- [Deployment, production (Render)](docs/c4/4-deployment-production.puml)
- [Deployment, local development (Cloudflare Tunnel)](docs/c4/4-deployment-local.puml)

Картинки в репозитории не храним. Посмотреть диаграмму можно в превью PlantUML в редакторе или отрендерить её во временную папку: `plantuml -tpng -o /tmp/c4 docs/c4/*.puml` (путь в `-o` нужен абсолютный, иначе картинки окажутся в `docs/c4/`).
