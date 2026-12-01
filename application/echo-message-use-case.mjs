import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const echoMessageUseCase = {
  async execute({ chatId, text }) {
    if (!text) {
      await telegramApiClient.sendMessage(chatId, "Напиши так: /echo привет");
      return;
    }

    await telegramApiClient.sendMessage(chatId, `🦆 Повторяю за тобой: ${text}`);
  },
};
