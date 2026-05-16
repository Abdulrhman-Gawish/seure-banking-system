import amqplib from "amqplib";
import { logger } from "../utils/logger.js";

let connection = null;

export const connectRabbitMQ = async (url) => {
  if (connection) return connection;
  try {
    connection = await amqplib.connect(url);
    logger.info("🐰 RabbitMQ Connected");

    connection.on("error", (err) => {
      logger.error(`RabbitMQ connection error: ${err.message}`);
    });

    connection.on("close", () => {
      logger.warn("RabbitMQ connection closed. Attempting to reconnect...");
      connection = null;
      setTimeout(() => connectRabbitMQ(url), 5000);
    });

    return connection;
  } catch (error) {
    logger.error(`Failed to connect to RabbitMQ: ${error.message}`);
    setTimeout(() => connectRabbitMQ(url), 5000);
    throw error;
  }
};

export const getRabbitMQConnection = () => {
  if (!connection) {
    throw new Error("RabbitMQ connection not established. Call connectRabbitMQ first.");
  }
  return connection;
};

export const publishEvent = async (exchange, routingKey, payload) => {
  const conn = getRabbitMQConnection();
  const channel = await conn.createChannel();
  
  try {
    await channel.assertExchange(exchange, "direct", { durable: true });
    const message = Buffer.from(JSON.stringify(payload));
    
    channel.publish(exchange, routingKey, message, {
      persistent: true,
      contentType: "application/json",
      timestamp: Math.floor(Date.now() / 1000),
      messageId: payload.transactionId || payload.id,
      headers: {
        eventType: routingKey,
        schemaVersion: "1.0",
      },
    });
    
    logger.info(`[RabbitMQ] Event published: ${routingKey}`);
  } catch (error) {
    logger.error(`[RabbitMQ] Publish error: ${error.message}`);
    throw error;
  } finally {
    await channel.close();
  }
};

export const consumeEvent = async (exchange, queue, routingKey, handler, dlx = `${exchange}.dlx`, dlq = `${queue}.dlq`) => {
  const conn = getRabbitMQConnection();
  const channel = await conn.createChannel();

  try {
    if (dlx && dlq) {
      await channel.assertExchange(dlx, "direct", { durable: true });
      await channel.assertQueue(dlq, { durable: true });
      await channel.bindQueue(dlq, dlx, routingKey);
    }

    await channel.assertExchange(exchange, "direct", { durable: true });
    
    const queueOptions = { durable: true };
    if (dlx) {
      queueOptions.arguments = {
        "x-dead-letter-exchange": dlx,
        "x-dead-letter-routing-key": routingKey,
      };
    }
    
    await channel.assertQueue(queue, queueOptions);
    await channel.bindQueue(queue, exchange, routingKey);
    await channel.prefetch(1);

    logger.info(`[RabbitMQ] Listening on queue: ${queue}`);

    channel.consume(queue, async (msg) => {
      if (!msg) return;
      try {
        const payload = JSON.parse(msg.content.toString());
        await handler(payload, msg, channel);
        channel.ack(msg);
      } catch (error) {
        logger.error(`[RabbitMQ] Consume error: ${error.message}`);
        channel.nack(msg, false, false); // Send to DLQ if configured
      }
    }, { noAck: false });

  } catch (error) {
    logger.error(`[RabbitMQ] Setup consumer error: ${error.message}`);
    await channel.close();
    throw error;
  }
};
