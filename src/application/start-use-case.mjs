import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { startPresenter } from "../presentation/start-presenter.mjs";

export const startUseCase = {
  async execute({ chatId, firstName }) {
    await telegramApiClient.sendMessage(chatId, startPresenter.greeting(firstName));
  },
};
