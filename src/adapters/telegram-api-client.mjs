import { config } from "../config.mjs";

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${config.telegramToken}`,
  timeoutMs: 10000,

  async getUpdates(offset) {
    const response = await fetch(`${this.baseUrl}/getUpdates?offset=${offset}`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    const data = await response.json();
    return data.result;
  },

  async sendMessage(chatId, text, replyToMessageId = null) {
    await fetch(`${this.baseUrl}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(this.timeoutMs),
      body: JSON.stringify({ chat_id: chatId, text, reply_parameters: this.replyParameters(replyToMessageId) }),
    });
  },

  async sendPhoto(chatId, photoUrl, caption, replyToMessageId = null) {
    const response = await fetch(`${this.baseUrl}/sendPhoto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(this.timeoutMs),
      body: JSON.stringify({
        chat_id: chatId,
        photo: photoUrl,
        caption: caption ?? undefined,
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
      signal: AbortSignal.timeout(this.timeoutMs),
      body: JSON.stringify({ url: webhookUrl, secret_token: config.webhookSecret }),
    });
    return response.json();
  },
};
