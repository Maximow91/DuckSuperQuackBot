import { serve } from "@hono/node-server";
import { httpApp } from "./presentation/http-app.mjs";
import { telegramApiClient } from "./adapters/telegram-api-client.mjs";
import { config } from "./config.mjs";

const missing = config.findMissing();

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  console.error("Set them in .env.local locally or in the Render Secret File .env (template: .env.example) and restart the bot.");
  process.exit(1);
}

const PORT = Number(process.env.PORT ?? 3002);

serve({ fetch: httpApp.fetch, port: PORT }, async (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);

  const webhookUrl = config.publicUrl + "/telegram/webhook";

  try {
    const result = await telegramApiClient.setWebhook(webhookUrl);
    console.log("setWebhook:", result);
  } catch (error) {
    console.error(`setWebhook failed: ${error.message}`);
  }
});
