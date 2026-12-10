import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";

export const getWeatherUseCase = {
  language: "ru",
  maxCityLength: 100,

  async execute({ chatId, city }) {
    const text = await getWeatherUseCase.getReply({ city });
    await telegramApiClient.sendMessage(chatId, text);
  },

  async getReply({ city }) {
    const { language, maxCityLength } = getWeatherUseCase;

    if (!city) {
      return "Напиши так: /weather Минск";
    }

    if (city.length > maxCityLength || !/^['’]?\p{L}[\p{L}\p{M}\s.,'’-]*$/u.test(city)) {
      return "Укажи название города буквами.\nНапример: /weather Минск";
    }

    let weather;

    try {
      weather = await weatherApiClient.getCurrentWeather(city, language);
    } catch (error) {
      console.error("getCurrentWeather:", error.message);
      return "Сервис погоды сейчас недоступен, попробуй позже";
    }

    if (weather === null) {
      return `Не нашёл город ${city}. Проверь название`;
    }

    return [
      `🌍 ${weather.city}, ${weather.country}`,
      `🌡 Температура: ${weather.temperature} °C`,
      `☁️ Небо: ${weather.condition}`,
    ].join("\n");
  },
};
