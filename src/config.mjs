export const config = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  webhookSecret: process.env.WEBHOOK_SECRET,
  weatherApiKey: process.env.WEATHER_API_KEY,
  publicUrl: process.env.PUBLIC_URL,

  findMissing() {
    return Object.entries(config)
      .filter(([, value]) => typeof value !== "function" && !String(value ?? "").trim())
      .map(([field]) => field.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase());
  },
};
