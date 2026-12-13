import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { jokeApiClient } from "../adapters/joke-api-client.mjs";
import { getJokePresenter } from "../presentation/get-joke-presenter.mjs";

export const getJokeUseCase = {
  categoryPattern: /^[a-z]+$/i,
  safeMode: true,

  async execute({ chatId, replyToMessageId, category }) {
    const text = await getJokeUseCase.getReply({ category });
    await telegramApiClient.sendMessage(chatId, text, replyToMessageId);
  },

  async getReply({ category }) {
    const { categoryPattern, safeMode } = getJokeUseCase;
    const hasCategory = category !== null && category !== undefined;

    if (hasCategory && !(typeof category === "string" && categoryPattern.test(category))) {
      return getJokePresenter.invalidRequest();
    }

    let joke;

    try {
      joke = await jokeApiClient.getJoke(hasCategory ? category : null, safeMode);
    } catch (error) {
      console.error("getJoke:", error.message);
      return getJokePresenter.unavailable();
    }

    if (joke === null) {
      return hasCategory ? getJokePresenter.notFound(category) : getJokePresenter.unavailable();
    }

    return getJokePresenter.joke(joke);
  },
};
