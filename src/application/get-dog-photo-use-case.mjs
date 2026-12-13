import { dogApiClient } from "../adapters/dog-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { getDogPhotoPresenter } from "../presentation/get-dog-photo-presenter.mjs";

export const getDogPhotoUseCase = {
  async execute({ chatId, replyToMessageId }) {
    let photoUrl;

    try {
      photoUrl = await dogApiClient.getRandomPhotoUrl();
    } catch (error) {
      console.error("getDogPhoto:", error.message);
      await telegramApiClient.sendMessage(chatId, getDogPhotoPresenter.unavailable(), replyToMessageId);
      return;
    }

    try {
      await telegramApiClient.sendPhoto(chatId, photoUrl, null, replyToMessageId);
    } catch (error) {
      console.error("getDogPhoto:", error.message);
      await telegramApiClient.sendMessage(chatId, getDogPhotoPresenter.photoNotSent(), replyToMessageId);
    }
  },
};
