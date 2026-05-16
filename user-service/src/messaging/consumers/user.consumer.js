import { consumeEvent, logger } from "@secure-banking/shared";
import { db } from "../../config/db.js";

export async function startUserConsumer() {
  await consumeEvent('notifications', 'user_profile_queue', 'user.created', async (data) => {
    try {
      logger.info(`User Created Event Received: ${JSON.stringify(data)}`);
      await db.userProfile.create({
        data: {
          userId: data.id,
          email: data.email,
          fullName: data.fullName
        }
      });
      logger.info(`UserProfile created for user ${data.id}`);
    } catch (err) {
      logger.error(`Error processing user.created event: ${err.message}`);
    }
  });
}
