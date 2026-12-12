import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const unknownCommandUseCase = {
  async execute({ chatId }) {
    const text = [
      "Рад буду помочь, выбери команду:",
      "/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR",
      "/weather <город> — погода сейчас, например /weather Минск",
      "/duck — случайная утка",
    ].join("\n");

    await telegramApiClient.sendMessage(chatId, text);
  },
};
