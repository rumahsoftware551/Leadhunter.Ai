import {
  pgTable,
  serial,
  text,
  varchar,
  boolean,
  integer,
  real,
  timestamp,
  pgEnum,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const leadStatusEnum = pgEnum("lead_status", [
  "new",
  "drafted",
  "contacted",
  "replied",
  "closed",
  "ignored",
]);

export type IndustryKey =
  | "kuliner"
  | "kecantikan"
  | "kesehatan"
  | "edukasi"
  | "otomotif"
  | "barbershop"
  | "properti"
  | "jasa_umum";

export type LayoutStyle =
  | "modern_split"
  | "editorial_luxury"
  | "bold_visual"
  | "warm_local"
  | "bento_grid"
  | "swiss_minimal"
  | "dark_prestige"
  | "magazine_story";

export interface WebsitePrototypeData {
  themeColor:
    | "emerald"
    | "blue"
    | "amber"
    | "rose"
    | "indigo"
    | "slate"
    | "teal"
    | "orange";
  industryKey?: IndustryKey;
  layoutStyle?: LayoutStyle;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutText: string;
  servicesHeading?: string;
  services: Array<{
    name: string;
    desc: string;
    priceHint?: string;
    image?: string;
  }>;
  highlights: string[];
  testimonials?: Array<{
    author: string;
    quote: string;
  }>;
  faqs?: Array<{
    q: string;
    a: string;
  }>;
  openingHours?: string;
  ctaHeading?: string;
  heroImage?: string;
  ctaText: string;
  footerNote: string;
}

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 150 }).notNull(),
  role: varchar("role", { length: 30 }).default("owner").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workspaces = pgTable("workspaces", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  agencyName: varchar("agency_name", { length: 150 }),
  agencyWa: varchar("agency_wa", { length: 30 }),
  plan: varchar("plan", { length: 30 }).default("free").notNull(),
  priceLanding: integer("price_landing").default(750000).notNull(),
  priceCompany: integer("price_company").default(1500000).notNull(),
  priceCustom: integer("price_custom").default(3000000).notNull(),
  pricingNote: text("pricing_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    workspaceId: integer("workspace_id").references(() => workspaces.id, {
      onDelete: "cascade",
    }),
    placeId: varchar("place_id", { length: 255 }).notNull(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  category: varchar("category", { length: 150 }),
  address: text("address"),
  phoneRaw: varchar("phone_raw", { length: 50 }),
  phoneWa: varchar("phone_wa", { length: 20 }),
  isMobile: boolean("is_mobile").default(false).notNull(),
  websiteUrl: text("website_url"),
  rating: real("rating"),
  reviewCount: integer("review_count").default(0).notNull(),
  priorityScore: integer("priority_score").default(0).notNull(),
  aiMessage: text("ai_message"),
  prototypeSlug: varchar("prototype_slug", { length: 255 }).unique(),
  prototypeJson: jsonb("prototype_json").$type<WebsitePrototypeData | null>(),
  demoViews: integer("demo_views").default(0).notNull(),
  demoLastViewedAt: timestamp("demo_last_viewed_at"),
  notes: text("notes"),
  followUpAt: timestamp("follow_up_at"),
  status: leadStatusEnum("status").default("new").notNull(),
    contactedAt: timestamp("contacted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    workspacePlaceUnique: uniqueIndex("leads_workspace_place_idx").on(
      table.workspaceId,
      table.placeId
    ),
  })
);

export const searchLogs = pgTable("search_logs", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").references(() => workspaces.id, {
    onDelete: "cascade",
  }),
  keyword: varchar("keyword", { length: 150 }).notNull(),
  location: varchar("location", { length: 150 }).notNull(),
  totalFetched: integer("total_fetched").default(0).notNull(),
  newInserted: integer("new_inserted").default(0).notNull(),
  searchedAt: timestamp("searched_at").defaultNow().notNull(),
});

export const promptTemplates = pgTable("prompt_templates", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").references(() => workspaces.id, {
    onDelete: "cascade",
  }),
  title: varchar("title", { length: 120 }).notNull(),
  systemInstruction: text("system_instruction").notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
});


export const usageLedger = pgTable(
  "usage_ledger",
  {
    id: serial("id").primaryKey(),
    workspaceId: integer("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    monthKey: varchar("month_key", { length: 7 }).notNull(), // YYYY-MM
    leadsFetched: integer("leads_fetched").default(0).notNull(),
    aiWaCount: integer("ai_wa_count").default(0).notNull(),
    aiWebCount: integer("ai_web_count").default(0).notNull(),
    imagesGen: integer("images_gen").default(0).notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    workspaceMonthUnique: uniqueIndex("usage_workspace_month_idx").on(
      table.workspaceId,
      table.monthKey
    ),
  })
);


export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  planCode: varchar("plan_code", { length: 30 }).notNull(),
  orderId: varchar("order_id", { length: 120 }).notNull().unique(),
  amount: integer("amount").notNull(),
  status: varchar("status", { length: 30 }).default("pending").notNull(),
  snapToken: text("snap_token"),
  paymentUrl: text("payment_url"),
  periodEnd: timestamp("period_end"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type UsageLedger = typeof usageLedger.$inferSelect;
export type Workspace = typeof workspaces.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type PromptTemplate = typeof promptTemplates.$inferSelect;