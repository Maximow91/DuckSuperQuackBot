import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";

export const getWeatherUseCase = {
  language: "ru",
  maxCityLength: 100,
  formatHint: "Формат: /weather <город>\nНапример: /weather Минск",

  async execute({ chatId, city }) {
    const text = await getWeatherUseCase.getReply({ city });
    await telegramApiClient.sendMessage(chatId, text);
  },

  async getReply({ city }) {
    const { language, maxCityLength, formatHint } = getWeatherUseCase;

    if (!city) {
      return `🤔 Не указан город.\n${formatHint}`;
    }

    if (city.length > maxCityLength) {
      return `🤔 Слишком длинное название города.\n${formatHint}`;
    }

    let weather;

    try {
      weather = await weatherApiClient.getCurrentWeather(city, language);
    } catch (error) {
      console.error("getCurrentWeather:", error.message);
      return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
    }

    if (weather === null) {
      return `❌ Не нашёл город «${city}».\n${formatHint}`;
    }

    return [
      `🌤 ${weather.city}, ${weather.country} (${weather.localTime})`,
      `${weather.condition}, ${weather.temperature}°C (ощущается как ${weather.feelsLike}°C)`,
      `Ветер ${weather.windKph} км/ч, влажность ${weather.humidity}%`,
    ].join("\n");
  },
};
