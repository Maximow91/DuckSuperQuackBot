import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const echoMessageUseCase = {
  maxTextLength: 4000,

  async execute({ chatId, text }) {
    if (!text) {
      await telegramApiClient.sendMessage(chatId, "Напиши так: /echo привет");
      return;
    }

    if (text.length > echoMessageUseCase.maxTextLength) {
      await telegramApiClient.sendMessage(chatId, "Слишком длинный текст");
      return;
    }

    await telegramApiClient.sendMessage(chatId, `🦆 Повторяю за тобой: ${text}`);
  },
};
