import { z } from "zod";
import { IsoTimestampSchema } from "./common";

export const CommunityPlatformSchema = z.enum([
  "reddit",
  "tripadvisor",
  "forum",
]);

export const IntentCategorySchema = z.enum([
  "route_advice",
  "gpx_navigation",
  "access_permits",
  "lodging_logistics",
]);

export const MatchedTrailRefSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name_en: z.string().min(1),
  route_status: z.string().min(1),
  is_published: z.boolean(),
  match_score: z.number().int().min(1),
});

export const CommunityQuestionSchema = z.object({
  id: z.string().min(1),
  platform: CommunityPlatformSchema,
  subreddit: z.string().min(1).nullable(),
  title: z.string().min(1),
  url: z.string().url(),
  author: z.string().min(1).nullable(),
  published_at: IsoTimestampSchema,
  age_hours: z.number().nonnegative(),
  snippet: z.string(),
  intent_score: z.number().int().min(0),
  intent_categories: z.array(IntentCategorySchema),
  intent_signals: z.array(z.string()),
  matched_trails: z.array(MatchedTrailRefSchema),
  suggested_path: z.string().min(1),
});

export const SeenQuestionEntrySchema = z.object({
  url: z.string().url(),
  platform: CommunityPlatformSchema,
  first_seen_at: IsoTimestampSchema,
  title: z.string().min(1).optional(),
});

export const SeenQuestionsCacheSchema = z.object({
  version: z.literal(1),
  updated_at: IsoTimestampSchema,
  seen: z.record(z.string().min(1), SeenQuestionEntrySchema),
});

export const RadarFetchSummarySchema = z.object({
  generated_at: IsoTimestampSchema,
  window_hours: z.number().positive(),
  dry_run: z.boolean(),
  subreddits_scanned: z.array(z.string().min(1)),
  queries_executed: z.number().int().nonnegative(),
  total_entries_fetched: z.number().int().nonnegative(),
  skipped_seen: z.number().int().nonnegative(),
  skipped_stale: z.number().int().nonnegative(),
  new_questions_count: z.number().int().nonnegative(),
  warnings: z.array(z.string()),
  questions: z.array(CommunityQuestionSchema),
});

export type CommunityPlatform = z.infer<typeof CommunityPlatformSchema>;
export type IntentCategory = z.infer<typeof IntentCategorySchema>;
export type MatchedTrailRef = z.infer<typeof MatchedTrailRefSchema>;
export type CommunityQuestion = z.infer<typeof CommunityQuestionSchema>;
export type SeenQuestionEntry = z.infer<typeof SeenQuestionEntrySchema>;
export type SeenQuestionsCache = z.infer<typeof SeenQuestionsCacheSchema>;
export type RadarFetchSummary = z.infer<typeof RadarFetchSummarySchema>;
