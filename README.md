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

Код лежит в `src/`. Три слоя, зависимости идут только сверху вниз: `presentation → application → adapters`.

- `presentation/` принимает вебхук, разбирает команду и выбирает use case;
- `application/` проверяет ввод, выполняет сценарий и готовит текст ответа;
- `adapters/` ходит во внешние API.

C4-диаграммы, исходники PlantUML лежат в [docs/c4](docs/c4):

- [Context](docs/c4/context.png)
- [Container](docs/c4/container.png)
- [Component](docs/c4/component.png)
- [Deployment](docs/c4/deployment.png)
