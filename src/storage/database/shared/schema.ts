import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// 用户表
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    email: varchar("email", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 128 }).notNull(),
    password: text("password"),
    isActive: boolean("is_active").default(true).notNull(),
    isPremium: boolean("is_premium").default(false).notNull(),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    emailIdx: index("users_email_idx").on(table.email),
  })
);

// RSS 源表
export const rssSources = pgTable(
  "rss_sources",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    url: text("url").notNull(),
    category: varchar("category", { length: 100 }),
    updateFrequency: varchar("update_frequency", { length: 50 }),
    status: varchar("status", { length: 20 }).notNull().default("healthy"),
    lastUpdated: timestamp("last_updated", { withTimezone: true }),
    lastError: text("last_error"),
    articleCount: integer("article_count").default(0).notNull(),
    isRecommended: boolean("is_recommended").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index("rss_sources_user_id_idx").on(table.userId),
    statusIdx: index("rss_sources_status_idx").on(table.status),
    urlUnique: unique("rss_sources_url_unique").on(table.url, table.userId),
  })
);

// 文章表
export const articles = pgTable(
  "articles",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    sourceId: varchar("source_id", { length: 36 })
      .notNull()
      .references(() => rssSources.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url").notNull(),
    content: text("content"),
    summary: text("summary"),
    author: varchar("author", { length: 255 }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    sourceIdIdx: index("articles_source_id_idx").on(table.sourceId),
    publishedAtIdx: index("articles_published_at_idx").on(table.publishedAt),
    urlHashIdx: index("articles_url_hash_idx").on(sql`(md5(url))`),
  })
);

// 日报表
export const dailyReports = pgTable(
  "daily_reports",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reportDate: timestamp("report_date", { withTimezone: true })
      .notNull()
      .unique(),
    categories: jsonb("categories").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("completed"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index("daily_reports_user_id_idx").on(table.userId),
    reportDateIdx: index("daily_reports_report_date_idx").on(table.reportDate),
    statusIdx: index("daily_reports_status_idx").on(table.status),
  })
);

// 标签表
export const tags = pgTable(
  "tags",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 50 }).notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    nameIdx: index("tags_name_idx").on(table.name),
  })
);

// 知识库项目表
export const knowledgeItems = pgTable(
  "knowledge_items",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    articleId: varchar("article_id", { length: 36 }).references(
      () => articles.id,
      { onDelete: "set null" }
    ),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    source: varchar("source", { length: 255 }),
    url: text("url"),
    note: text("note"),
    isFavorite: boolean("is_favorite").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index("knowledge_items_user_id_idx").on(table.userId),
    articleIdIdx: index("knowledge_items_article_id_idx").on(table.articleId),
    isFavoriteIdx: index("knowledge_items_is_favorite_idx").on(table.isFavorite),
  })
);

// 知识库项目标签关联表
export const knowledgeItemTags = pgTable(
  "knowledge_item_tags",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    knowledgeItemId: varchar("knowledge_item_id", { length: 36 })
      .notNull()
      .references(() => knowledgeItems.id, { onDelete: "cascade" }),
    tagId: varchar("tag_id", { length: 36 })
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    knowledgeItemIdIdx: index("knowledge_item_tags_knowledge_item_id_idx").on(
      table.knowledgeItemId
    ),
    tagIdIdx: index("knowledge_item_tags_tag_id_idx").on(table.tagId),
    uniquePair: unique("knowledge_item_tags_unique_pair").on(
      table.knowledgeItemId,
      table.tagId
    ),
  })
);

// Zod schemas with date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// User schemas
export const insertUserSchema = createCoercedInsertSchema(users).pick({
  email: true,
  name: true,
  password: true,
  isPremium: true,
});

export const updateUserSchema = createCoercedInsertSchema(users)
  .pick({
    email: true,
    name: true,
    isActive: true,
    isPremium: true,
  })
  .partial();

// RSS Source schemas
export const insertRssSourceSchema = createCoercedInsertSchema(rssSources).pick({
  userId: true,
  name: true,
  url: true,
  category: true,
  updateFrequency: true,
  status: true,
  isRecommended: true,
});

export const updateRssSourceSchema = createCoercedInsertSchema(rssSources)
  .pick({
    name: true,
    category: true,
    updateFrequency: true,
    status: true,
    lastError: true,
  })
  .partial();

// Article schemas
export const insertArticleSchema = createCoercedInsertSchema(articles).pick({
  sourceId: true,
  title: true,
  url: true,
  content: true,
  summary: true,
  author: true,
  publishedAt: true,
});

// Daily Report schemas
export const insertDailyReportSchema = createCoercedInsertSchema(dailyReports).pick({
  userId: true,
  reportDate: true,
  categories: true,
  status: true,
  error: true,
});

export const updateDailyReportSchema = createCoercedInsertSchema(dailyReports)
  .pick({
    categories: true,
    status: true,
    error: true,
  })
  .partial();

// Tag schemas
export const insertTagSchema = createCoercedInsertSchema(tags).pick({
  name: true,
});

// Knowledge Item schemas
export const insertKnowledgeItemSchema = createCoercedInsertSchema(
  knowledgeItems
).pick({
  userId: true,
  articleId: true,
  title: true,
  summary: true,
  source: true,
  url: true,
  note: true,
  isFavorite: true,
});

export const updateKnowledgeItemSchema = createCoercedInsertSchema(
  knowledgeItems
)
  .pick({
    title: true,
    summary: true,
    note: true,
    isFavorite: true,
  })
  .partial();

// Knowledge Item Tag schemas
export const insertKnowledgeItemTagSchema =
  createCoercedInsertSchema(knowledgeItemTags).pick({
    knowledgeItemId: true,
    tagId: true,
  });

// TypeScript types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;

export type RssSource = typeof rssSources.$inferSelect;
export type InsertRssSource = z.infer<typeof insertRssSourceSchema>;
export type UpdateRssSource = z.infer<typeof updateRssSourceSchema>;

export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;

export type DailyReport = typeof dailyReports.$inferSelect;
export type InsertDailyReport = z.infer<typeof insertDailyReportSchema>;
export type UpdateDailyReport = z.infer<typeof updateDailyReportSchema>;

export type Tag = typeof tags.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;

export type KnowledgeItem = typeof knowledgeItems.$inferSelect;
export type InsertKnowledgeItem = z.infer<typeof insertKnowledgeItemSchema>;
export type UpdateKnowledgeItem = z.infer<typeof updateKnowledgeItemSchema>;

export type KnowledgeItemTag = typeof knowledgeItemTags.$inferSelect;
export type InsertKnowledgeItemTag = z.infer<typeof insertKnowledgeItemTagSchema>;
