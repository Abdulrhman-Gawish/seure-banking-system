import { publishEvent } from "@secure-banking/shared";
import { env } from "../config/env.js";
import { EVENTS } from "@secure-banking/shared";

export const publishTransactionEvent = async (payload) => {
  await publishEvent(env.RABBITMQ_EXCHANGE, EVENTS.TRANSACTION_COMPLETED, payload);
};
