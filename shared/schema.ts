import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tracks = pgTable("tracks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  prompt: text("prompt").notNull(),
  audioUrl: text("audio_url"),
  duration: integer("duration").default(12),
  status: text("status").notNull().default("pending"), // pending, completed, failed
});

export const insertTrackSchema = createInsertSchema(tracks).omit({
  id: true,
  audioUrl: true,
  status: true,
});

export type InsertTrack = z.infer<typeof insertTrackSchema>;
export type Track = typeof tracks.$inferSelect;
