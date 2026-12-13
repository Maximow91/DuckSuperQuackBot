export const startPresenter = {
  greeting(firstName) {
    const greeting = firstName ? `👋 Привет, ${firstName}!` : "👋 Привет!";

    return [
      `${greeting} Я умею конвертировать валюты, показывать погоду, присылать уток и шутить.`,
      "Попробуй, например:",
      "/convert 100 USD EUR",
      "/weather Минск",
      "/duck",
      "/joke programming",
    ].join("\n");
  },
};
