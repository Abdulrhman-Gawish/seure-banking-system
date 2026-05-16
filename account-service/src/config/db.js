import { PrismaClient } from "@prisma/client";
import { createDbClient } from "@secure-banking/shared";
import { env } from "./env.js";

export const db = createDbClient(PrismaClient, env.NODE_ENV);

// For backwards compatibility in this service while refactoring
export const prisma = db;
