import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const convertCurrencyUseCase = {
  maxAmount: 1_000_000_000_000,
  resultDigits: 4,
  formatHint: "Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR",

  async execute({ chatId, amount, fromCurrency, toCurrency }) {
    const text = await convertCurrencyUseCase.getReply({ amount, fromCurrency, toCurrency });
    await telegramApiClient.sendMessage(chatId, text);
  },

  async getReply({ amount, fromCurrency, toCurrency }) {
    const { maxAmount, formatHint } = convertCurrencyUseCase;
    const notUnderstood = `🤔 Не понял запрос.\n${formatHint}`;
    const currencyPattern = /^[a-z]{3}$/i;

    if (
      !/^\d+([.,]\d+)?$/.test(amount ?? "") ||
      !currencyPattern.test(fromCurrency ?? "") ||
      !currencyPattern.test(toCurrency ?? "")
    ) {
      return notUnderstood;
    }

    const normalizedAmount = amount.replace(",", ".");
    const value = Number(normalizedAmount);

    if (value === 0) {
      return notUnderstood;
    }

    if (value > maxAmount) {
      return "Слишком большая сумма";
    }

    const base = fromCurrency.toUpperCase();
    const quote = toCurrency.toUpperCase();
    let exchange;

    try {
      exchange = await frankfurterApiClient.getRate(base, quote);
    } catch (error) {
      console.error("getRate:", error.message);
      return "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";
    }

    if (exchange === null) {
      const currencies = base === quote ? base : `${base} или ${quote}`;
      return `❌ Не знаю такую валюту (${currencies}).\n${formatHint}`;
    }

    const { formatExact, formatResult } = convertCurrencyUseCase;
    const result = value * exchange.rate;

    return [
      `💱 ${formatExact(normalizedAmount)} ${base} = ${formatResult(result)} ${quote}`,
      `Курс на ${exchange.date}: 1 ${base} = ${formatExact(exchange.rate)} ${quote}`,
    ].join("\n");
  },

  formatExact(value) {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }).format(value);
  },

  formatResult(value) {
    const { resultDigits } = convertCurrencyUseCase;
    const isTiny = value > 0 && value < 10 ** -resultDigits;
    const options = isTiny ? { maximumSignificantDigits: resultDigits } : { maximumFractionDigits: resultDigits };
    return new Intl.NumberFormat("en-US", options).format(value);
  },
};
