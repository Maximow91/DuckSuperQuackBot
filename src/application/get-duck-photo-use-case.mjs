import { duckApiClient } from "../adapters/duck-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { getDuckPhotoPresenter } from "../presentation/get-duck-photo-presenter.mjs";

export const getDuckPhotoUseCase = {
  async execute({ chatId, replyToMessageId }) {
    try {
      const photoUrl = await duckApiClient.getRandomPhotoUrl();
      await telegramApiClient.sendPhoto(chatId, photoUrl, getDuckPhotoPresenter.caption(), replyToMessageId);
    } catch (error) {
      console.error("getDuckPhoto:", error.message);
      await telegramApiClient.sendMessage(chatId, getDuckPhotoPresenter.unavailable(), replyToMessageId);
    }
  },
};
