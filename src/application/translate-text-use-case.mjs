import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { workersAiClient } from "../adapters/workers-ai-client.mjs";
import { translateTextPresenter } from "../presentation/translate-text-presenter.mjs";

export const translateTextUseCase = {
  maxTextLength: 500,
  russianLetterPattern: /[а-яё]/iu,

  async execute({ chatId, replyToMessageId, text }) {
    const reply = await translateTextUseCase.getReply({ text });
    await telegramApiClient.sendMessage(chatId, reply, replyToMessageId);
  },

  async getReply({ text }) {
    const { maxTextLength, russianLetterPattern } = translateTextUseCase;
    const trimmed = typeof text === "string" ? text.trim() : "";

    if (!trimmed) {
      return translateTextPresenter.textMissing();
    }

    if ([...trimmed].length > maxTextLength) {
      return translateTextPresenter.textTooLong();
    }

    if (!russianLetterPattern.test(trimmed)) {
      return translateTextPresenter.notRussian();
    }

    let translation;

    try {
      translation = await workersAiClient.translate(trimmed);
    } catch (error) {
      console.error("translate:", error.message);
      return translateTextPresenter.unavailable();
    }

    return translateTextPresenter.translated(translation);
  },
};
