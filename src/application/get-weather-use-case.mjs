import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";
import { getWeatherPresenter } from "../presentation/get-weather-presenter.mjs";

export const getWeatherUseCase = {
  language: "ru",
  maxCityLength: 100,

  async execute({ chatId, replyToMessageId, city }) {
    const text = await getWeatherUseCase.getReply({ city });
    await telegramApiClient.sendMessage(chatId, text, replyToMessageId);
  },

  async getReply({ city }) {
    const { language, maxCityLength } = getWeatherUseCase;

    if (!city) {
      return getWeatherPresenter.cityMissing();
    }

    if ([...city].length > maxCityLength) {
      return getWeatherPresenter.cityTooLong();
    }

    let weather;

    try {
      weather = await weatherApiClient.getCurrentWeather(city, language);
    } catch (error) {
      console.error("getCurrentWeather:", error.message);
      return getWeatherPresenter.unavailable();
    }

    if (weather === null) {
      return getWeatherPresenter.cityNotFound(city);
    }

    return getWeatherPresenter.currentWeather(weather);
  },
};
