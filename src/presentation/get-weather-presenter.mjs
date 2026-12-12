export const getWeatherPresenter = {
  formatHint: "Формат: /weather <город>\nНапример: /weather Минск",

  currentWeather({ city, country, localTime, condition, temperature, feelsLike, windKph, humidity }) {
    return [
      `🌤 ${city}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${windKph} км/ч, влажность ${humidity}%`,
    ].join("\n");
  },

  cityMissing() {
    return `🤔 Не указан город.\n${getWeatherPresenter.formatHint}`;
  },

  cityTooLong() {
    return `🤔 Слишком длинное название города.\n${getWeatherPresenter.formatHint}`;
  },

  cityNotFound(city) {
    return `❌ Не нашёл город «${city}».\n${getWeatherPresenter.formatHint}`;
  },

  unavailable() {
    return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
  },
};
