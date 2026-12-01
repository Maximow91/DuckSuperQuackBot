import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

export const convertCurrencyUseCase = {
  targetCurrency: "USD",
  maxAmount: 1_000_000_000_000,

  async execute({ chatId, amount, currency }) {
    const text = await convertCurrencyUseCase.getReply({ amount, currency });
    await telegramApiClient.sendMessage(chatId, text);
  },

  async getReply({ amount, currency }) {
    const { targetCurrency, maxAmount } = convertCurrencyUseCase;

    if (!amount || !currency) {
      return "Напиши так: /convert 100 EUR";
    }

    if (!/^-?\d+([.,]\d+)?$/.test(amount)) {
      return "Сумма должна быть числом, например: /convert 100 EUR";
    }

    const normalizedAmount = amount.replace(",", ".");
    const value = Number(normalizedAmount);

    if (value <= 0) {
      return "Сумма должна быть больше нуля";
    }

    if (value > maxAmount) {
      return "Слишком большая сумма";
    }

    if (!/^[a-z]{3}$/i.test(currency)) {
      return "Код валюты это три латинские буквы, а сумма пишется без пробелов.\nНапример: /convert 1000 EUR";
    }

    const base = currency.toUpperCase();
    let rate;

    try {
      rate = await frankfurterApiClient.getRate(base, targetCurrency);
    } catch (error) {
      console.error("getRate:", error.message);
      return "Сервис курсов сейчас недоступен, попробуй позже";
    }

    if (rate === null) {
      return `Не знаю валюту ${base}. Проверь код`;
    }

    const result = value * rate;
    const formattedResult = result.toFixed(result < 0.01 ? 8 : 2);

    return `${normalizedAmount} ${base} = ${formattedResult} ${targetCurrency}`;
  },
};
