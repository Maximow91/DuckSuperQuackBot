export const translateTextPresenter = {
  formatHint: "Формат: /translate <текст на русском>\nНапример: /translate Привет, как дела?",

  translated(translation) {
    return `🇬🇧 ${translation}`;
  },

  textMissing() {
    return `🤔 Не указан текст для перевода.\n${translateTextPresenter.formatHint}`;
  },

  textTooLong() {
    return `🤔 Слишком длинный текст: не больше 500 символов.\n${translateTextPresenter.formatHint}`;
  },

  notRussian() {
    return `🤔 Перевожу только с русского на английский.\n${translateTextPresenter.formatHint}`;
  },

  unavailable() {
    return "⚠️ Сервис переводов сейчас недоступен, попробуй позже.";
  },
};
