import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const unknownCommandUseCase = {
  async execute({ chatId }) {
    await telegramApiClient.sendMessage(chatId, "Не понял. Список команд: /start");
  },
};
