# DuckSuperQuackBot 🦆

Telegram-бот на Node.js и Hono. Показывает погоду, переводит деньги в доллары и присылает уток. Апдейты приходят через вебхук.

## Команды

| Команда | Что делает | Откуда данные |
|---|---|---|
| `/start` | приветствие по имени и примеры команд | - |
| `/weather <город>` | погода сейчас: местное время, описание, температура и ощущаемая температура, ветер, влажность | [WeatherAPI.com](https://www.weatherapi.com/) |
| `/convert <сумма> <из валюты> <в валюту>` | пересчёт суммы по текущему курсу с датой курса | [Frankfurter](https://frankfurter.dev/) |
| `/duck` ⭐ | случайное фото утки | [random-d.uk](https://random-d.uk/) |

На некорректный ввод и сбой внешнего сервиса бот отвечает понятным сообщением.

## Пример диалога

![Диалог с ботом: /start, /weather, /convert и /duck](docs/screenshots/dialog.png)

## ⭐ Дополнительная команда: /duck

`/duck` присылает случайное фото утки из бесплатного API random-d.uk, ключ не нужен. Вместо прокрастинации - смотри на уток.

## Как запустить

Нужны Node.js 20+ и [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).

1. Установить зависимости:

   ```bash
   npm install
   ```

2. Создать в корне проекта файл `token.mjs` (он в `.gitignore`):

   ```js
   export const TELEGRAM_TOKEN = "токен от @BotFather";
   export const WEBHOOK_SECRET = "любая строка: латинские буквы, цифры, _ и -";
   export const WEATHER_API_KEY = "ключ WeatherAPI.com";
   ```

3. Запустить туннель и скопировать его адрес `https://....trycloudflare.com`:

   ```bash
   npm run tunnel
   ```

4. Вставить адрес в `webhookUrl` в `src/index.mjs` и во втором терминале запустить бота:

   ```bash
   npm start
   ```

   В консоли должно появиться `setWebhook: { ok: true, ... }`. Адрес туннеля меняется при каждом запуске.

## Архитектура

Код лежит в `src/`. Три слоя, зависимости идут сверху вниз: `presentation → application → adapters`. Единственное временное исключение: use case импортирует свой presenter из presentation, чтобы получить текст ответа. Исключение уйдёт с введением инверсии зависимостей.

- `presentation/` принимает вебхук, разбирает команду и аргументы в значения нужных типов и выбирает use case; presenter'ы формируют тексты ответов;
- `application/` проверяет бизнес-правила, выполняет сценарий и отправляет ответ, текст берёт у своего presenter'а;
- `adapters/` ходит во внешние API.

C4-диаграммы в формате PlantUML лежат в [docs/c4](docs/c4):

- [Context](docs/c4/1-context.puml)
- [Container](docs/c4/2-container.puml)
- Component: [обзор](docs/c4/3-component.puml) и срезы по сценариям — [/convert](docs/c4/3-component-convert.puml), [/weather](docs/c4/3-component-weather.puml), [/duck](docs/c4/3-component-duck.puml), [/start и ответ по умолчанию](docs/c4/3-component-simple-replies.puml)
- [Deployment, production (Render)](docs/c4/4-deployment-production.puml)
- [Deployment, local development (Cloudflare Tunnel)](docs/c4/4-deployment-local.puml)

Картинки в репозитории не храним. Посмотреть диаграмму можно в превью PlantUML в редакторе или отрендерить её локально: `plantuml -tpng docs/c4/*.puml`.
