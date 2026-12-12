import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { convertCurrencyPresenter } from "../presentation/convert-currency-presenter.mjs";

export const convertCurrencyUseCase = {
  maxAmount: 1_000_000_000_000,

  async execute({ chatId, replyToMessageId, amount, fromCurrency, toCurrency }) {
    const text = await convertCurrencyUseCase.getReply({ amount, fromCurrency, toCurrency });
    await telegramApiClient.sendMessage(chatId, text, replyToMessageId);
  },

  async getReply({ amount, fromCurrency: base, toCurrency: quote }) {
    if (!Number.isFinite(amount) || amount <= 0 || !base || !quote) {
      return convertCurrencyPresenter.invalidRequest();
    }

    if (amount > convertCurrencyUseCase.maxAmount) {
      return convertCurrencyPresenter.tooLarge();
    }

    let exchange;

    try {
      exchange = await frankfurterApiClient.getRate(base, quote);
    } catch (error) {
      console.error("getRate:", error.message);
      return convertCurrencyPresenter.unavailable();
    }

    if (exchange === null) {
      return convertCurrencyPresenter.unknownCurrency({ base, quote });
    }

    return convertCurrencyPresenter.converted({
      amount,
      base,
      quote,
      result: amount * exchange.rate,
      rate: exchange.rate,
      date: exchange.date,
    });
  },
};
