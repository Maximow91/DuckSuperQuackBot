import { duckApiClient } from "../adapters/duck-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const getDuckPhotoUseCase = {
  caption: "🦆 Кря!",

  async execute({ chatId }) {
    try {
      const photoUrl = await duckApiClient.getRandomPhotoUrl();
      await telegramApiClient.sendPhoto(chatId, photoUrl, getDuckPhotoUseCase.caption);
    } catch (error) {
      console.error("getDuckPhoto:", error.message);
      await telegramApiClient.sendMessage(chatId, "⚠️ Сервис уток сейчас недоступен, попробуй позже.");
    }
  },
};
