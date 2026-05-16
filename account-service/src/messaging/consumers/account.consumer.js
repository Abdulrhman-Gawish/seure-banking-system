import { consumeEvent, logger, EVENTS } from "@secure-banking/shared";
import { createAccountFromEvent } from "../../services/account.service.js";
import { env } from "../../config/env.js";

export async function startAccountConsumers() {
  const EXCHANGE = "notifications"; // Use a shared exchange from env or constants
  const QUEUE = "account_creation_queue";
  const ROUTING_KEY = EVENTS.USER_CREATED;

  await consumeEvent(EXCHANGE, QUEUE, ROUTING_KEY, async (data) => {
    logger.info(`Received USER_CREATED event for user: ${data.id}`);
    try {
      await createAccountFromEvent(data);
    } catch (err) {
      logger.error(`Failed to process account creation for user ${data.id}: ${err.message}`);
      throw err; // Will be sent to DLQ if configured in shared
    }
  });
}
