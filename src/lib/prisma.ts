import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

// Cache PrismaClient across hot-reloads in dev AND warm serverless/VPS invocations
global.prisma = prisma;

export default prisma;
