import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const startUseCase = {
  async execute({ chatId }) {
    const text = [
      "🦆 Привет! Я DuckSuperQuackBot.",
      "",
      "Вот что я умею:",
      "/start - показать это сообщение",
      "/weather <город> - погода сейчас, например: /weather Минск",
      "/convert <сумма> <валюта> - переведу в доллары, например: /convert 100 EUR",
      "/duck - пришлю случайную утку",
      "/echo <текст> - повторю за тобой, например: /echo привет",
    ].join("\n");

    await telegramApiClient.sendMessage(chatId, text);
  },
};
