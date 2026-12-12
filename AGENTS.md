# DuckSuperQuackBot: архитектура бота

Эти правила относятся ко всему проекту. Здесь Telegram-бот на Node.js и Hono: апдейты приходят через вебхук на HTTP-сервер. Структура и имена повторяют конспект урока «w01-12 Бот на Hono, три слоя». Каждое изменение и каждая новая функция следуют правилам ниже.

## Архитектура: урезанная чистая архитектура из трёх слоёв

```
DuckSuperQuackBot/
├── AGENTS.md
├── package.json
├── token.mjs                              секреты, в .gitignore
└── src/
    ├── index.mjs                          точка входа: serve + setWebhook
    ├── presentation/
    │   ├── http-app.mjs                       httpApp: Hono-приложение, подключает роутеры, 404
    │   ├── telegram-webhook-router.mjs        telegramWebhookRouter: POST /webhook
    │   ├── start-presenter.mjs                startPresenter: greeting(firstName) → текст
    │   ├── get-weather-presenter.mjs          getWeatherPresenter: currentWeather, cityMissing, cityTooLong, cityNotFound, unavailable → текст
    │   ├── convert-currency-presenter.mjs     convertCurrencyPresenter: converted, invalidRequest, tooLarge, unknownCurrency, unavailable → текст
    │   ├── get-duck-photo-presenter.mjs       getDuckPhotoPresenter: caption, unavailable → текст
    │   └── unknown-command-presenter.mjs      unknownCommandPresenter: commandList() → текст
    ├── application/
    │   ├── start-use-case.mjs                 startUseCase: execute({ chatId, replyToMessageId, firstName })
    │   ├── get-weather-use-case.mjs           getWeatherUseCase: execute({ chatId, replyToMessageId, city })
    │   ├── convert-currency-use-case.mjs      convertCurrencyUseCase: execute({ chatId, replyToMessageId, amount, fromCurrency, toCurrency })
    │   ├── get-duck-photo-use-case.mjs        getDuckPhotoUseCase: execute({ chatId, replyToMessageId })
    │   └── unknown-command-use-case.mjs       unknownCommandUseCase: execute({ chatId, replyToMessageId })
    └── adapters/
        ├── weather-api-client.mjs             weatherApiClient: getCurrentWeather(city, language)
        ├── frankfurter-api-client.mjs         frankfurterApiClient: getRate(base, quote)
        ├── duck-api-client.mjs                duckApiClient: getRandomPhotoUrl()
        └── telegram-api-client.mjs            telegramApiClient: getUpdates, sendMessage, sendPhoto, setWebhook
```

Presentation — это primary (driving) адаптеры: то, что «пинает» приложение. Раньше пинал таймер polling'а, теперь пинает Hono. При смене фреймворка меняется только presentation, `application/` и `adapters/` остаются прежними.

### Направление зависимостей

**Только сверху вниз: presentation → application → adapters.**

- Слой импортирует только слой ровно под собой. Presentation не обращается к adapters напрямую.
- Нижний слой ничего не знает о верхних и ничего из них не импортирует. **Единственное временное исключение: use case импортирует свой `...Presenter` из presentation** и вызывает его, чтобы получить текст ответа. Presenter — чистые функции: берёт смысл (`converted({...})`, `unavailable()`), возвращает строку, ничего не импортирует из application и adapters и не ходит в сеть. Исключение уйдёт с введением инверсии зависимостей: presenter станет параметром `execute`. Других импортов снизу вверх не заводим.
- Импорты внутри одного слоя разрешены: `http-app.mjs` подключает роутеры из соседних файлов `presentation/`. Правило выше запрещает только прыжки через слой и импорты снизу вверх.
- Код лежит в `src/`: три папки слоёв и `index.mjs`. В корне — `token.mjs`, `package.json`, документация.
- `index.mjs` — не слой, а точка сборки: импортирует `httpApp` из presentation и `telegramApiClient` из adapters, запускает сервер и регистрирует вебхук.
- **Без dependency inversion.** Никаких интерфейсов, портов, передачи зависимостей параметрами или фабрик. Верхний слой импортирует нижний объект по имени и вызывает его напрямую.

### Объекты, а не классы

- **Классы не используем.** Каждый модуль слоя экспортирует один объект как `export const`. В application и adapters это объектный литерал. В presentation роутер и приложение — объект Hono (`export const httpApp = new Hono()`, `export const telegramWebhookRouter = new Hono()`), маршруты на нём объявляются в том же файле; presenter — объектный литерал.
- Состояние и настройки (например, `baseUrl`) хранятся полями объекта.
- В адаптере методы обращаются к своему объекту через `this` (`this.baseUrl`), как в конспекте. Это работает, потому что их всегда вызывают через объект: `telegramApiClient.sendMessage(...)`.
- Если метод передаётся как колбэк без объекта (`array.map(obj.method)`, `setInterval(obj.method, ...)`), `this` в нём будет `undefined`. В таком методе обращаемся к объекту по имени (`telegramApiClient.baseUrl`).
- Модуль при импорте может создать объект Hono и объявить маршруты, но не запускает сервер и не ходит в сеть. Запуск — только в `index.mjs`.

### Ответственность слоёв (separation of concerns)

**Adapters** — единственное место, которое знает, как разговаривать с внешними системами (Telegram Bot API, WeatherAPI.com, Frankfurter, random-d.uk); один клиент на один сервис:
- адрес API и токен, имена методов, `secret_token`, тело запроса и заголовки;
- методы принимают простые значения и сами собирают формат Telegram (`sendMessage(chatId, text, replyToMessageId)` → `{ chat_id, text, reply_parameters: { message_id } }`; без `replyToMessageId` поля `reply_parameters` в запросе нет);
- `getUpdates(offset)` — для polling, сейчас не используется: при включённом вебхуке Telegram его не обслуживает;
- `setWebhook(webhookUrl)` получает URL параметром и возвращает ответ Telegram целиком (`{ ok, result, description }`): кому интересно, тот сам сделает `await`.

**Application** — логика бота (сценарий):
- решает, **что произошло** (запрос некорректен, сумма слишком большая, валюта неизвестна, сервис недоступен, успех), вызывает соответствующий метод своего presenter и отправляет полученный текст через `telegramApiClient`; сценарий (кому, сколько сообщений, в каком порядке) остаётся в use case;
- **не знает текстов ответов**, эмодзи, формата чисел и подсказок команд: всё это в presenter;
- получает уже разобранные данные нужных типов (`{ chatId }`, `{ chatId, city }`, `{ chatId, amount, fromCurrency, toCurrency }`, где `amount` — число), а не сырой апдейт Telegram и не строку команды; отсутствующее или неразобранное значение приходит как `null`;
- проверяет бизнес-правила (сумма больше нуля и не больше `maxAmount`, длина города, валюта известна сервису) и на `null` сам выбирает ответ: вызывающей стороне не доверяет и проверяет правила, даже если presentation их уже отсёк;
- один сценарий — один use case; новую команду добавляем в два места: пример в приветствие `startPresenter` и строку в список команд `unknownCommandPresenter` (`/start` в этот список не входит);
- не знает про HTTP, Hono, `fetch`, формат Telegram и расписание.

**Presentation** — как к нам стучатся снаружи:
- Hono-приложение, роутеры, маршруты, коды ответов, адреса и порты;
- роутер проверяет секрет, делит текст апдейта на команду (до первого пробела, без `@имя_бота`, в нижнем регистре) и аргумент (всё остальное) и через `switch` выбирает use case;
- роутер разбирает аргумент в значения нужных типов: это формат вызывающей стороны, а не бизнес-правило. Разбор живёт в локальных (не экспортируемых) функциях `parse...` в конце файла роутера, а обработчик маршрута только вызывает их и use case. Не смог разобрать или значения нет — передаёт `null`, а не отвечает пользователю сам: use case вызывается всегда, тексты ответов только в presenter'ах, которые вызывает use case;
- аргумент `/convert` делится на сумму (первое слово), исходную валюту (второе) и целевую валюту (остальное). Сумма — число (`12,5` → `12.5`, `-5` → `-5`: знак разбирается, а запрет отрицательных — бизнес-правило), коды валют — три латинские буквы в верхнем регистре. Лишние слова попадают в целевую валюту и дают `null`;
- для `/weather` пустой аргумент — `null`;
- для `/start` роутер передаёт имя отправителя (`from.first_name`); если сообщение отправлено от имени группы или канала (есть `sender_chat`) или имени нет, передаёт `null`;
- неизвестная команда и обычный текст идут в `unknownCommandUseCase`;
- роутер вызывает только use case, presenter'ы не вызывает;
- **presenter** (`...Presenter`) — единственное место с текстами ответов бота, эмодзи, форматом чисел и подсказками формата команд (русский текст из ТЗ); один presenter на один use case, объект с методами по исходам. Методы обращаются к своему объекту по имени (`convertCurrencyPresenter.formatHint`).

### Именование

| Слой | Объект (camelCase) | Файл (kebab-case) |
|---|---|---|
| Presentation, приложение | `httpApp` | `http-app.mjs` |
| Presentation, роутер | `telegramWebhookRouter` | `telegram-webhook-router.mjs` |
| Presentation, presenter | `convertCurrencyPresenter` | `convert-currency-presenter.mjs` |
| Adapters | `telegramApiClient` | `telegram-api-client.mjs` |

Суффиксы ролей: `...Router` для роутеров Hono в presentation, `...Presenter` для текстов ответов в presentation, `...UseCase` в application, `...Client` в adapters. Главный метод use case — `execute`. Один объект — один файл. Имена папок слоёв: `presentation`, `application`, `adapters`.

Имя use case одинаково на use case диаграмме, на C4 и в коде: `UC_ConvertCurrency` ↔ `uc-convert-currency.puml` ↔ `convertCurrencyUseCase` ↔ `convert-currency-use-case.mjs`. Presenter называется так же, как его use case: `convertCurrencyUseCase` ↔ `convertCurrencyPresenter`. Если use case уже есть в коде, под код переименовывается диаграмма; для нового сценария имя задаёт use case диаграмма.

### Куда класть новое

- Новый сценарий поведения бота → новый `...UseCase` в `application/` с методом `execute` и парный `...Presenter` в `presentation/` с текстами ответов.
- Новый внешний сервис (другой API, файл, база) → новый `...Client` в `adapters/`.
- Новые HTTP-маршруты → новый `...Router` в `presentation/` (`new Hono()` с маршрутами), подключается в `http-app.mjs` через `httpApp.route(префикс, роутер)`. Внутри роутера пути добавляются сегментами.
- Новая низкоуровневая деталь общения с Telegram (endpoint, content type, JSON, форматирование) → метод `telegramApiClient`. Use case передаёт смысл, а адаптер собирает формат Telegram.

## Работа с Telegram Bot API

- Каждый метод адаптера сам делает свой `fetch`: `getUpdates` — `GET` с `offset` в query, `sendMessage`, `sendPhoto` и `setWebhook` — `POST` с JSON-телом (`Content-Type: application/json`).
- Ответ Telegram на `data.ok` не проверяем и ошибку не бросаем, как в конспекте. Исключение — `sendPhoto`: картинку по ссылке скачивает Telegram и может отказать, поэтому при `!response.ok` метод бросает исключение. `setWebhook` возвращает ответ целиком: `index.mjs` выводит его, и `ok: false` видно в консоли. Ошибка `sendMessage` сейчас не видна нигде.
- Реплай — поле `reply_parameters: { message_id }` в `sendMessage` и `sendPhoto`. Устаревший `reply_to_message_id` не используем.
- `parse_mode` не используем: текст уходит как есть, поэтому `<`, `*`, `_` от пользователя не нужно экранировать.

## Работа с внешними API данных

- `weatherApiClient.getCurrentWeather(city, language)` — `GET https://api.weatherapi.com/v1/current.json` с параметрами `key`, `q`, `lang`. Возвращает `{ city, country, localTime, condition, temperature, feelsLike, windKph, humidity }`. «Город не найден» — `400` с `error.code` `1006` (`notFoundCode`), любой другой `400` — исключение.
- `frankfurterApiClient.getRate(base, quote)` — `GET https://api.frankfurter.dev/v2/rate/{base}/{quote}`, без ключа. Возвращает `{ rate, date }`. Суммы API не пересчитывает, умножает use case.
- `duckApiClient.getRandomPhotoUrl()` — `GET https://random-d.uk/api/v2/random?type=jpg`, без ключа. Возвращает адрес картинки (`url`), `null` не бывает.
- Статус проверяем сами: `fetch` не бросает исключение на 4xx и 5xx. Не найдено (у Frankfurter `404` и `422`, у WeatherAPI код `1006`) — адаптер возвращает `null`. Остальные плохие статусы — `throw new Error(...)`.
- У запроса есть таймаут: `AbortSignal.timeout(this.timeoutMs)`.
- Use case ловит исключение адаптера, пишет `error.message` в консоль и отвечает пользователю, что сервис недоступен. В `try` только запрос к API, без `sendMessage`. В `getDuckPhotoUseCase` в `try` есть ещё `sendPhoto`: для пользователя оба сбоя означают одно и то же.
- Бизнес-правила ввода проверяет use case до запроса к API (формат разбирает presentation). Адаптер текст для пользователя не формирует.
- Константа лежит полем объекта в том слое, который отвечает за её смысл: бизнес-правила `maxAmount`, `language`, `maxCityLength` — в use case; отображение `resultDigits` и `formatHint` (у `/convert` и `/weather` свой) — в presenter; `baseUrl`, `timeoutMs` и `notFoundCode` — в адаптере. Общего файла констант нет.

## Вебхук

- `index.mjs` после старта сервера вызывает `telegramApiClient.setWebhook(webhookUrl)` и выводит результат. URL вебхука собирается в `index.mjs` из адреса туннеля и пути `/telegram/webhook`.
- Адрес туннеля прописан в коде — это хардкод только для разработки. Адрес Cloudflare Quick Tunnel меняется при каждом запуске `npm run tunnel`: его нужно вставить в `index.mjs` и перезапустить сервер.
- `telegramWebhookRouter` проверяет заголовок `X-Telegram-Bot-Api-Secret-Token`. Не совпал с `WEBHOOK_SECRET` — `401 { message: "Unauthorized" }`.
- Роутер берёт `update.message`, а если его нет, `update.edited_message`: правка сообщения работает как новая команда. На исправленное сообщение бот отвечает реплаем (FR-1.4): роутер передаёт в use case `replyToMessageId` — id исправленного сообщения, для нового сообщения `null`. Use case передаёт его в `sendMessage` и `sendPhoto`.
- Новое сообщение без текста (стикер, фото) в личном чате (`chat.type === "private"`) роутер передаёт в `unknownCommandUseCase`.
- Остальные апдейты без текста (группы, правки, служебные события) роутер подтверждает пустым `{}` и не передаёт в use case.
- Неизвестный путь — `404 { message: "Not Found ☕", code: "404" }` из `http-app.mjs`.
- Порядок запуска: сначала `npm run tunnel` (берём адрес), потом `npm start`. Порт — `process.env.PORT`, по умолчанию `3002`.

## Код

- ES-модули `.mjs`, Node.js 20+ (этого требует `@hono/node-server`; встроенный `fetch`, top-level `await`).
- Зависимости: только `hono` и `@hono/node-server`. Новые npm-пакеты — только по договорённости.
- Комментариев в коде не пишем. Что делает слой и чего он не знает, описано в этом файле. Исключение — короткий комментарий в одну строку над каждой локальной функцией `parse...` в роутере: что она возвращает и когда `null`.

## Секреты

- `TELEGRAM_TOKEN`, `WEBHOOK_SECRET` и `WEATHER_API_KEY` лежат в `token.mjs` в корне проекта, вне `src/`. Слои импортируют его как `../../token.mjs`.
- `WEATHER_API_KEY` импортируется только в `weatherApiClient`. Ключ уходит в адресе запроса, поэтому адрес в консоль не выводим.
- `TELEGRAM_TOKEN` импортируется только в `telegramApiClient`. `WEBHOOK_SECRET` — в адаптере (отправить в `setWebhook`) и в `telegramWebhookRouter` (проверить заголовок).
- `token.mjs` в `.gitignore`. **Никогда не коммитить** его и не вписывать токен или секрет в код.

## Диаграммы

- C4-диаграммы лежат в `docs/c4/` в формате PlantUML: context, container, component, deployment. Картинки (PNG, SVG) в репозитории не храним: в `docs/` лежат только `.puml`.
- Context, container и component показывают продакшн-схему: Telegram доставляет вебхук приложению напрямую. Deployment разделена на две: `4-deployment-production.puml` — Render (сборка из GitHub при push), `4-deployment-local.puml` — MacBook и Cloudflare Quick Tunnel для разработки. Имена в `@startuml` — `deployment-production` и `deployment-local`.
- Переменные окружения и файлы с секретами на диаграммах не показываем: ни контейнером, ни компонентом, ни стрелкой.
- Component-диаграмма разделена по сценариям: `3-component.puml` — обзор (вход, роутер, use case'ы, `telegramApiClient`; без presenter'ов, клиентов данных и их внешних сервисов), срезы `3-component-convert.puml`, `3-component-weather.puml`, `3-component-duck.puml`, `3-component-simple-replies.puml` (`/start` и ответ по умолчанию). Имя в `@startuml` — `component`, `component-convert` и т. д. Новый сценарий — новый срез `3-component-<сценарий>.puml` и ссылка на него в описании use case на обзоре и в `README.md`. Общие компоненты (роутер, `telegramApiClient`) повторяются на срезах, при их изменении правим все файлы.
- **Весь текст в диаграммах — на английском**: заголовки, названия, описания, подписи стрелок.
- После изменения `.puml` проверить синтаксис: `plantuml -checkonly docs/c4/*.puml`. Чтобы посмотреть на картинку, рендерить во временную папку по абсолютному пути (`plantuml -tpng -o /абсолютный/путь docs/c4/*.puml`), а не в `docs/c4/`: относительный путь в `-o` PlantUML считает от папки с `.puml`.

## Проверка

- `node --check` для каждого изменённого файла.
- Поведение проверяем на подменённом `fetch` (`node --import <stub>.mjs <запуск>.mjs`), а не на живом боте: настоящий запуск вызывает `setWebhook` и отправляет сообщения в чаты.
- Тестовый запуск — на другом порту через `PORT=3199` (порт 3002 может быть занят живым сервером).
