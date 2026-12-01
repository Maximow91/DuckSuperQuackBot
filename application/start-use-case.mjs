import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const startUseCase = {
  async execute({ chatId }) {
    const text = [
      "🦆 Привет! Я DuckSuperQuackBot.",
      "",
      "Вот что я умею:",
      "/start - показать это сообщение",
      "/echo <текст> - повторю за тобой, например: /echo привет",
    ].join("\n");

    await telegramApiClient.sendMessage(chatId, text);
  },
};
