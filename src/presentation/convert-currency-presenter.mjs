export const convertCurrencyPresenter = {
  resultDigits: 4,
  formatHint: "Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR",

  converted({ amount, base, quote, result, rate, date }) {
    const { formatExact, formatResult } = convertCurrencyPresenter;

    return [
      `💱 ${formatExact(amount)} ${base} = ${formatResult(result)} ${quote}`,
      `Курс на ${date}: 1 ${base} = ${formatExact(rate)} ${quote}`,
    ].join("\n");
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${convertCurrencyPresenter.formatHint}`;
  },

  tooLarge() {
    return "Слишком большая сумма";
  },

  unknownCurrency({ base, quote }) {
    const currencies = base === quote ? base : `${base} или ${quote}`;
    return `❌ Не знаю такую валюту (${currencies}).\n${convertCurrencyPresenter.formatHint}`;
  },

  unavailable() {
    return "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";
  },

  formatExact(value) {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }).format(value);
  },

  formatResult(value) {
    const { resultDigits } = convertCurrencyPresenter;
    const isTiny = value > 0 && value < 10 ** -resultDigits;
    const options = isTiny ? { maximumSignificantDigits: resultDigits } : { maximumFractionDigits: resultDigits };
    return new Intl.NumberFormat("en-US", options).format(value);
  },
};
