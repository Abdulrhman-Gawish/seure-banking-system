import { PrismaClient } from "@prisma/client";
import { createDbClient } from "@secure-banking/shared";
import { env } from "./env.js";

export const db = createDbClient(PrismaClient, env.NODE_ENV);
