import { consumeEvent, logger, EVENTS } from "@secure-banking/shared";
import { dispatch } from "./handlers.js";

const EXCHANGE = process.env.RABBITMQ_EXCHANGE || "notifications";
const QUEUE = process.env.RABBITMQ_QUEUE || "transaction_notifications";
const ROUTING_KEY = process.env.RABBITMQ_ROUTING_KEY || EVENTS.TRANSACTION_COMPLETED;
const DLX = process.env.RABBITMQ_DLX || "notifications.dlx";
const DLQ = process.env.RABBITMQ_DLQ || "transaction_notifications.dead";

export const start = async () => {
  await consumeEvent(EXCHANGE, QUEUE, ROUTING_KEY, async (payload) => {
    logger.info(`[Consumer] Received ${payload.type} txId=${payload.transactionId}`);
    await dispatch(payload);
    logger.info(`[Consumer] Processed ${payload.transactionId}`);
  }, DLX, DLQ);
};
