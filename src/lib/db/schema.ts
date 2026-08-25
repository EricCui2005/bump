import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const people = sqliteTable("people", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  channel: text("channel").notNull(),
  title: text("title"),
  organization: text("organization"),
  note: text("note"),
  cadenceDays: integer("cadence_days").notNull(),
  includeWeekends: integer("include_weekends", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at").notNull(),
});

export const followups = sqliteTable("followups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  personId: integer("person_id")
    .notNull()
    .references(() => people.id, { onDelete: "cascade" }),
  followedUpAt: integer("followed_up_at").notNull(),
  note: text("note"),
});

export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;
export type Followup = typeof followups.$inferSelect;
export type NewFollowup = typeof followups.$inferInsert;
