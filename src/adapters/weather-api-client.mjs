import { WEATHER_API_KEY } from "../../token.mjs";

export const weatherApiClient = {
  baseUrl: "https://api.weatherapi.com/v1",
  timeoutMs: 5000,
  notFoundCode: 1006,

  async getCurrentWeather(city, language) {
    const params = new URLSearchParams({ key: WEATHER_API_KEY, q: city, lang: language });
    const response = await fetch(`${this.baseUrl}/current.json?${params}`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (response.status === 400) {
      const { error } = await response.json();

      if (error?.code === this.notFoundCode) {
        return null;
      }
    }

    if (!response.ok) {
      throw new Error(`WeatherAPI: status ${response.status}`);
    }

    const { location, current } = await response.json();

    return {
      city: location.name,
      country: location.country,
      localTime: location.localtime,
      condition: current.condition.text,
      temperature: current.temp_c,
      feelsLike: current.feelslike_c,
      windKph: current.wind_kph,
      humidity: current.humidity,
    };
  },
};
