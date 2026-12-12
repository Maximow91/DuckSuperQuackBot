export const startPresenter = {
  greeting(firstName) {
    const greeting = firstName ? `👋 Привет, ${firstName}!` : "👋 Привет!";

    return [
      `${greeting} Я умею конвертировать валюты, показывать погоду и присылать уток.`,
      "Попробуй, например:",
      "/convert 100 USD EUR",
      "/weather Минск",
      "/duck",
    ].join("\n");
  },
};
