export const unknownCommandPresenter = {
  commandList() {
    return [
      "Рад буду помочь, выбери команду:",
      "/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR",
      "/weather <город> — погода сейчас, например /weather Минск",
      "/duck — случайная утка",
    ].join("\n");
  },
};
