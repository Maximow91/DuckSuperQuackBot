import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const startUseCase = {
  async execute({ chatId, firstName }) {
    const greeting = firstName ? `👋 Привет, ${firstName}!` : "👋 Привет!";
    const text = [
      `${greeting} Я умею конвертировать валюты, показывать погоду и присылать уток.`,
      "Попробуй, например:",
      "/convert 100 USD EUR",
      "/weather Минск",
      "/duck",
    ].join("\n");

    await telegramApiClient.sendMessage(chatId, text);
  },
};
