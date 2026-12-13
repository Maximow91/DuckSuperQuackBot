export const getJokePresenter = {
  formatHint: "Формат: /joke или /joke <категория>\nКатегории: Misc, Programming, Pun, Spooky, Christmas\nНапример: /joke programming",

  joke(joke) {
    const text = joke.type === "twopart" ? `${joke.setup}\n\n${joke.delivery}` : joke.text;
    return `😄 ${text}`;
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${getJokePresenter.formatHint}`;
  },

  notFound(category) {
    return `❌ Не нашёл шуток в категории «${category}».\n${getJokePresenter.formatHint}`;
  },

  unavailable() {
    return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
  },
};
