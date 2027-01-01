// Puts videos.json (made by build.mjs) into the Video table. Videos already there are updated.
//
//   node scripts/videos/load.mjs videos.json
//
// Uses DIRECT_URL or DATABASE_URL, from the environment or .env. It touches no other table.
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile();
} catch {
  // No .env file: the address comes from the environment.
}
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url } } });
const videos = JSON.parse(readFileSync(process.argv[2], "utf8"));
for (const { id, ...video } of videos) {
  await prisma.video.upsert({ where: { id }, create: { id, ...video }, update: video });
  console.log("saved", id, video.level, video.lines.length, "lines");
}
console.log("Videos in the database:", await prisma.video.count());
await prisma.$disconnect();
