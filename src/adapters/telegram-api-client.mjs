import { TELEGRAM_TOKEN, WEBHOOK_SECRET } from "../../token.mjs";

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  async getUpdates(offset) {
    const response = await fetch(`${this.baseUrl}/getUpdates?offset=${offset}`);
    const data = await response.json();
    return data.result;
  },

  async sendMessage(chatId, text, replyToMessageId = null) {
    await fetch(`${this.baseUrl}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, reply_parameters: this.replyParameters(replyToMessageId) }),
    });
  },

  async sendPhoto(chatId, photoUrl, caption, replyToMessageId = null) {
    const response = await fetch(`${this.baseUrl}/sendPhoto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        photo: photoUrl,
        caption,
        reply_parameters: this.replyParameters(replyToMessageId),
      }),
    });

    if (!response.ok) {
      throw new Error(`Telegram sendPhoto: status ${response.status}`);
    }
  },

  replyParameters(replyToMessageId) {
    return replyToMessageId === null ? undefined : { message_id: replyToMessageId };
  },

  async setWebhook(webhookUrl) {
    const response = await fetch(`${this.baseUrl}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: WEBHOOK_SECRET }),
    });
    return response.json();
  },
};
