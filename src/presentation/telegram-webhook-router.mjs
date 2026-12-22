import { Hono } from "hono";
import { config } from "../config.mjs";
import { startUseCase } from "../application/start-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { convertCurrencyUseCase } from "../application/convert-currency-use-case.mjs";
import { getDuckPhotoUseCase } from "../application/get-duck-photo-use-case.mjs";
import { getJokeUseCase } from "../application/get-joke-use-case.mjs";
import { getDogPhotoUseCase } from "../application/get-dog-photo-use-case.mjs";
import { translateTextUseCase } from "../application/translate-text-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== config.webhookSecret) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  const update = await c.req.json();

  try {
    const message = update.message ?? update.edited_message;

    if (!message?.text) {
      if (update.message?.chat.type === "private") {
        await unknownCommandUseCase.execute({ chatId: update.message.chat.id, replyToMessageId: null });
      }

      return c.json({});
    }

    const chatId = message.chat.id;
    const replyToMessageId = parseReplyToMessageId(update);
    const { command, argument, rawArgument } = parseCommand(message.text);

    switch (command) {
      case "/start":
        await startUseCase.execute({ chatId, replyToMessageId, firstName: parseFirstName(message) });
        break;
      case "/weather":
        await getWeatherUseCase.execute({ chatId, replyToMessageId, city: parseCity(argument) });
        break;
      case "/convert":
        await convertCurrencyUseCase.execute({ chatId, replyToMessageId, ...parseConvertArgument(argument) });
        break;
      case "/duck":
        await getDuckPhotoUseCase.execute({ chatId, replyToMessageId });
        break;
      case "/joke":
        await getJokeUseCase.execute({ chatId, replyToMessageId, category: parseCategory(argument) });
        break;
      case "/dog":
        await getDogPhotoUseCase.execute({ chatId, replyToMessageId });
        break;
      case "/translate":
        await translateTextUseCase.execute({ chatId, replyToMessageId, text: parseText(rawArgument) });
        break;
      default:
        await unknownCommandUseCase.execute({ chatId, replyToMessageId });
    }
  } catch (error) {
    console.error("webhook:", error.message);
  }

  return c.json({});
});

// id исправленного сообщения, чтобы ответить на него реплаем; null для нового сообщения.
function parseReplyToMessageId(update) {
  return update.message ? null : update.edited_message.message_id;
}

// Делит текст на команду (без @имя_бота, в нижнем регистре), аргумент с одиночными пробелами и аргумент как есть.
function parseCommand(text) {
  const trimmed = text.trim();
  const [firstWord] = trimmed.split(/\s+/);
  const command = firstWord.split("@")[0].toLowerCase();
  const rawArgument = trimmed.slice(firstWord.length).trim();
  const argument = rawArgument.replace(/\s+/g, " ");
  return { command, argument, rawArgument };
}

// Имя отправителя; null, если пишет группа или канал (sender_chat) или имени нет.
function parseFirstName(message) {
  return message.sender_chat ? null : (message.from?.first_name ?? null);
}

// Город из аргумента /weather; null, если аргумента нет.
function parseCity(argument) {
  return argument || null;
}

// Категория шутки из аргумента /joke как есть; null, если аргумента нет.
function parseCategory(argument) {
  return argument || null;
}

// Текст для /translate как есть, с переносами строк; null, если текста нет.
function parseText(rawArgument) {
  return rawArgument || null;
}

// Аргумент /convert: сумма, исходная и целевая валюты; лишние слова дают toCurrency: null.
function parseConvertArgument(argument) {
  const [amountText, fromText, ...rest] = argument.split(" ");
  return {
    amount: parseAmount(amountText),
    fromCurrency: parseCurrency(fromText),
    toCurrency: parseCurrency(rest.join(" ")),
  };
}

// Сумма числом (12,5 → 12.5, знак разбирается); null, если это не число.
function parseAmount(text) {
  return /^-?\d+([.,]\d+)?$/.test(text ?? "") ? Number(text.replace(",", ".")) : null;
}

// Код валюты из трёх латинских букв в верхнем регистре; иначе null.
function parseCurrency(text) {
  return /^[a-z]{3}$/i.test(text ?? "") ? text.toUpperCase() : null;
}
