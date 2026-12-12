import { Hono } from "hono";
import { WEBHOOK_SECRET } from "../../token.mjs";
import { startUseCase } from "../application/start-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { convertCurrencyUseCase } from "../application/convert-currency-use-case.mjs";
import { getDuckPhotoUseCase } from "../application/get-duck-photo-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  const update = await c.req.json();
  const message = update.message ?? update.edited_message;

  if (!message?.text) {
    if (update.message?.chat.type === "private") {
      await unknownCommandUseCase.execute({ chatId: update.message.chat.id });
    }

    return c.json({});
  }

  const chatId = message.chat.id;
  const text = message.text.trim();
  const [firstWord] = text.split(/\s+/);
  const command = firstWord.split("@")[0].toLowerCase();
  const argument = text.slice(firstWord.length).trim().replace(/\s+/g, " ");

  switch (command) {
    case "/start": {
      const firstName = message.sender_chat ? undefined : message.from?.first_name;
      await startUseCase.execute({ chatId, firstName });
      break;
    }
    case "/weather":
      await getWeatherUseCase.execute({ chatId, city: argument });
      break;
    case "/convert": {
      const [amount, fromCurrency, ...rest] = argument.split(/\s+/);
      await convertCurrencyUseCase.execute({ chatId, amount, fromCurrency, toCurrency: rest.join(" ") });
      break;
    }
    case "/duck":
      await getDuckPhotoUseCase.execute({ chatId });
      break;
    default:
      await unknownCommandUseCase.execute({ chatId });
  }

  return c.json({});
});
