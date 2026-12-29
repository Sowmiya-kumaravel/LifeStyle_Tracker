import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

const globalForPrisma = globalThis as typeof globalThis & {
  trackerPrisma?: PrismaClient;
};

export function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");

  return (globalForPrisma.trackerPrisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  }));
}

export function ownerId() {
  const id = process.env.OWNER_USER_ID?.trim();
  if (!id) throw new Error("OWNER_USER_ID is not configured.");
  return id;
}
