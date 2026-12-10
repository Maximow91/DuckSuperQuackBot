import { duckApiClient } from "../adapters/duck-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const getDuckPhotoUseCase = {
  async execute({ chatId }) {
    try {
      const photoUrl = await duckApiClient.getRandomPhotoUrl();
      await telegramApiClient.sendPhoto(chatId, photoUrl);
    } catch (error) {
      console.error("getDuckPhoto:", error.message);
      await telegramApiClient.sendMessage(chatId, "Утка не прилетела, попробуй ещё раз");
    }
  },
};
