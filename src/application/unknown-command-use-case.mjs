import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { unknownCommandPresenter } from "../presentation/unknown-command-presenter.mjs";

export const unknownCommandUseCase = {
  async execute({ chatId, replyToMessageId }) {
    await telegramApiClient.sendMessage(chatId, unknownCommandPresenter.commandList(), replyToMessageId);
  },
};
