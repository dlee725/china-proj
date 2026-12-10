import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PILOT_DATASET } from "../src/data/pilot-data";
import {
  CommunityQuestionSchema,
  RadarFetchSummarySchema,
  SeenQuestionsCacheSchema,
  type CommunityQuestion,
  type IntentCategory,
  type MatchedTrailRef,
  type RadarFetchSummary,
  type SeenQuestionsCache,
} from "../src/lib/schemas/community-radar";

export const DEFAULT_SUBREDDITS = [
  "chinatravel",
  "solotravel",
  "hiking",
  "backpacking",
] as const;

export const DEFAULT_WINDOW_HOURS = 48;
export const DEFAULT_CACHE_PATH = resolve(
  process.cwd(),
  "data/seen-questions.json",
);
export const USER_AGENT =
  "script:china-hiking-community-radar:v1.0 (read-only research)";

export interface RawFeedEntry {
  id: string;
  title: string;
  url: string;
  author: string | null;
  publishedAt: string;
  contentText: string;
  subreddit: string;
}

const TRAIL_ALIAS_MAP: Record<string, string[]> = {
  "tiger-leaping-gorge-high-trail": [
    "tiger leaping gorge",
    "tlg",
    "tiger leaping",
    "hutiaoxia",
    "虎跳峡",
    "halfway guesthouse",
    "tea horse guesthouse",
    "naxi family guesthouse",
    "28 bends",
  ],
  "yubeng-sacred-waterfall": [
    "yubeng",
    "sacred waterfall",
    "shenpu",
    "雨崩",
    "神瀑",
  ],
  "yubeng-ninong-canyon": ["ninong", "ninong canyon", "尼农", "yubeng"],
  "yubeng-xidang-access": ["xidang", "西当", "yubeng"],
  "wudi-lake-alpine-loop": ["wudi lake", "wudihu", "无底湖", "geza"],
  "yubeng-ice-lake": ["ice lake", "binghu", "冰湖", "yubeng"],
  "yubeng-nise-route": ["nise", "尼色", "yubeng"],
  "yubeng-sacred-lake": ["sacred lake", "shenhu", "神湖", "yubeng"],
  "nanjiluo-alpine-lakes": ["nanjiluo", "南极洛", "weixi", "badi"],
  "abuji-tso-traverse": ["abuji tso", "abujicuo", "abuji", "阿布吉措"],
  "haba-black-lake": [
    "haba black lake",
    "haba snow mountain",
    "haba",
    "哈巴雪山",
    "黑海",
  ],
  "ganheba-glacier-valley": [
    "ganheba",
    "干河坝",
    "jade dragon snow mountain",
    "yulong snow mountain",
    "玉龙雪山",
  ],
  "meili-north-slope": [
    "meili north slope",
    "meili snow mountain",
    "kawagarbo",
    "梅里雪山",
    "梅里北坡",
  ],
  "qianhu-mountain-lakes": ["qianhu mountain", "qianhushan", "千湖山"],
  "pudacuo-niru-trail": ["niru", "pudacuo", "尼汝", "普达措"],
  "kongque-mountain-pass": ["kongque mountain", "kongqueshan", "孔雀山", "degong"],
};

const INTENT_RULES: Array<{
  category: IntentCategory;
  basePoints: number;
  extraPoints: number;
  patterns: Array<{ label: string; regex: RegExp }>;
}> = [
  {
    category: "gpx_navigation",
    basePoints: 22,
    extraPoints: 5,
    patterns: [
      { label: "gpx", regex: /\bgpx\b/i },
      { label: "kml", regex: /\bkml\b/i },
      { label: "garmin", regex: /\bgarmin\b/i },
      { label: "gaia", regex: /\bgaia\b/i },
      { label: "alltrails", regex: /\balltrails\b/i },
      { label: "gcj-02", regex: /\bgcj[- ]?02\b/i },
      { label: "gps offset", regex: /\bgps\s*offset\b|\bmap\s*offset\b/i },
      { label: "offline map", regex: /\boffline\s*maps?\b/i },
      { label: "navigation", regex: /\bnavigation\b|\btrack\b|\bwaypoints?\b/i },
    ],
  },
  {
    category: "access_permits",
    basePoints: 20,
    extraPoints: 4,
    patterns: [
      { label: "open/closed", regex: /\b(open|closed|closure|reopen)\b/i },
      { label: "permit", regex: /\bpermits?\b/i },
      { label: "foreigner access", regex: /\bforeigners?\b|\bpassport\b/i },
      { label: "restricted", regex: /\brestricted\b|\bbanned\b|\ballowed\b/i },
      { label: "ticket", regex: /\btickets?\b|\bentry\s*fee\b|\bpark\s*pass\b/i },
    ],
  },
  {
    category: "lodging_logistics",
    basePoints: 16,
    extraPoints: 3,
    patterns: [
      { label: "guesthouse", regex: /\bguesthouses?\b|\blodging\b|\bhostels?\b/i },
      { label: "booking", regex: /\bbook(ing)?\b|\breserv(e|ation)\b|\btrip\.com\b/i },
      { label: "luggage", regex: /\bluggage\b|\bbaggage\b|\bstorage\b/i },
      { label: "transport", regex: /\bbus\b|\bshuttle\b|\btaxi\b|\bdriver\b|\btransfer\b/i },
    ],
  },
  {
    category: "route_advice",
    basePoints: 12,
    extraPoints: 3,
    patterns: [
      { label: "hike/trek", regex: /\b(hike|hiking|trek|trekking|trail)\b/i },
      { label: "route/itinerary", regex: /\b(route|itinerary|stages?)\b/i },
      { label: "altitude/conditions", regex: /\b(altitude|elevation|snow|weather|conditions)\b/i },
      { label: "self-guided", regex: /\b(self[- ]?guided|solo|without a guide|guide)\b/i },
    ],
  },
];

const QUESTION_SIGNAL_REGEX =
  /\?|\b(anyone|advice|recommend|recommendation|how to|how do i|is it|can i|should i|worth it|help|tips|question)\b/i;

const YUNNAN_GEO_REGEX =
  /\b(yunnan|shangri[- ]?la|lijiang|deqin|weixi|meili|yubeng|tiger leaping)\b/i;

export function buildSearchQueries(): string[] {
  return [
    '"Tiger Leaping Gorge" OR Yubeng OR "Wudi Lake" OR Nanjiluo OR "Abuji Tso"',
    '"Haba Snow Mountain" OR "Haba Black Lake" OR Ganheba OR "Meili Snow Mountain" OR "Qianhu Mountain" OR Niru',
    '(Yunnan OR Shangri-La OR Lijiang OR Deqin) (hike OR hiking OR trek OR GPX OR guesthouse)',
  ];
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number.parseInt(code, 10)),
    );
}

export function stripHtmlToSnippet(html: string, maxLength = 320): string {
  const decoded = decodeHtmlEntities(html);
  const withoutTags = decoded
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (withoutTags.length <= maxLength) {
    return withoutTags;
  }
  return `${withoutTags.slice(0, maxLength - 1).trimEnd()}…`;
}

function extractTagValue(block: string, tagName: string): string | null {
  const regex = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i",
  );
  const match = block.match(regex);
  return match?.[1]?.trim() ?? null;
}

function extractLinkHref(block: string): string | null {
  const match = block.match(/<link\b[^>]*\bhref="([^"]+)"[^>]*\/?>/i);
  return match?.[1] ? decodeHtmlEntities(match[1]) : null;
}

function normalizeRedditPostId(rawId: string | null, url: string): string {
  const commentMatch = url.match(/\/comments\/([a-z0-9]+)\b/i);
  if (commentMatch?.[1]) {
    return `t3_${commentMatch[1].toLowerCase()}`;
  }
  if (rawId && rawId.trim().length > 0) {
    return rawId.trim();
  }
  return url;
}

export function parseRedditAtomFeed(
  xml: string,
  subreddit: string,
): RawFeedEntry[] {
  const entries: RawFeedEntry[] = [];
  const entryRegex = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;

  for (const match of xml.matchAll(entryRegex)) {
    const block = match[1];
    if (!block) continue;

    const rawTitle = extractTagValue(block, "title");
    const url = extractLinkHref(block);
    const published =
      extractTagValue(block, "published") ?? extractTagValue(block, "updated");

    if (!rawTitle || !url || !published) continue;

    const rawId = extractTagValue(block, "id");
    const authorBlock = extractTagValue(block, "author");
    const rawAuthor = authorBlock ? extractTagValue(authorBlock, "name") : null;
    const rawContent = extractTagValue(block, "content") ?? "";

    const parsedDate = new Date(published);
    if (Number.isNaN(parsedDate.getTime())) continue;

    entries.push({
      id: normalizeRedditPostId(rawId, url),
      title: decodeHtmlEntities(rawTitle).replace(/\s+/g, " ").trim(),
      url,
      author: rawAuthor ? decodeHtmlEntities(rawAuthor).trim() : null,
      publishedAt: parsedDate.toISOString(),
      contentText: stripHtmlToSnippet(rawContent),
      subreddit,
    });
  }

  return entries;
}

export function matchTrails(text: string): MatchedTrailRef[] {
  const normalized = text.toLowerCase();
  const matches: MatchedTrailRef[] = [];

  for (const trail of PILOT_DATASET.trails) {
    const aliases = new Set<string>([
      trail.name_en.toLowerCase(),
      trail.name_zh.toLowerCase(),
      ...(TRAIL_ALIAS_MAP[trail.slug] ?? []),
    ]);

    let score = 0;
    for (const alias of aliases) {
      if (alias.length < 3) continue;
      if (normalized.includes(alias.toLowerCase())) {
        score += alias === "yubeng" ? 1 : 3;
      }
    }

    if (score > 0) {
      matches.push({
        slug: trail.slug,
        name_en: trail.name_en,
        route_status: trail.route_status,
        is_published: trail.is_published,
        match_score: score,
      });
    }
  }

  return matches.sort((a, b) => {
    if (b.match_score !== a.match_score) return b.match_score - a.match_score;
    if (a.is_published !== b.is_published) return a.is_published ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });
}

export function scoreTravelerIntent(
  title: string,
  snippet: string,
  matchedTrails: MatchedTrailRef[],
): {
  score: number;
  categories: IntentCategory[];
  signals: string[];
} {
  const combined = `${title} ${snippet}`;
  let score = 0;
  const categories: IntentCategory[] = [];
  const signals: string[] = [];

  if (QUESTION_SIGNAL_REGEX.test(combined)) {
    score += 15;
    signals.push("question_intent");
  }

  for (const rule of INTENT_RULES) {
    const matchedLabels: string[] = [];
    for (const pattern of rule.patterns) {
      if (pattern.regex.test(combined)) {
        matchedLabels.push(pattern.label);
      }
    }
    if (matchedLabels.length > 0) {
      categories.push(rule.category);
      score +=
        rule.basePoints + (matchedLabels.length - 1) * rule.extraPoints;
      signals.push(...matchedLabels);
    }
  }

  if (matchedTrails.length > 0) {
    score += 25;
    signals.push(`trail:${matchedTrails[0].slug}`);
  } else if (YUNNAN_GEO_REGEX.test(combined)) {
    score += 10;
    signals.push("region:yunnan");
  }

  return {
    score,
    categories,
    signals: Array.from(new Set(signals)),
  };
}

export function resolveSuggestedPath(
  matchedTrails: MatchedTrailRef[],
  categories: IntentCategory[],
  combinedText: string,
): string {
  const publishableMatch = matchedTrails.find(
    (t) => t.is_published && t.route_status !== "closed_permanent",
  );
  if (publishableMatch) {
    return `/trails/${publishableMatch.slug}`;
  }

  if (
    categories.includes("gpx_navigation") &&
    /\b(gcj[- ]?02|offset|garmin|gaia|gps)\b/i.test(combinedText)
  ) {
    return "/guides/china-gps-offset-gcj02-garmin-gaia";
  }

  if (categories.includes("lodging_logistics") && categories.length === 1) {
    return "/lodging";
  }

  return "/destinations/yunnan";
}

export function loadSeenCache(
  cachePath: string,
  nowIso: string,
): SeenQuestionsCache {
  if (!existsSync(cachePath)) {
    return SeenQuestionsCacheSchema.parse({
      version: 1,
      updated_at: nowIso,
      seen: {},
    });
  }

  const raw = JSON.parse(readFileSync(cachePath, "utf8")) as unknown;
  return SeenQuestionsCacheSchema.parse(raw);
}

export function saveSeenCache(
  cachePath: string,
  cache: SeenQuestionsCache,
): void {
  const validated = SeenQuestionsCacheSchema.parse(cache);
  mkdirSync(dirname(cachePath), { recursive: true });
  writeFileSync(cachePath, `${JSON.stringify(validated, null, 2)}\n`, "utf8");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

export interface FetchRadarOptions {
  subreddits?: readonly string[];
  windowHours?: number;
  minScore?: number;
  dryRun?: boolean;
  noCache?: boolean;
  cachePath?: string;
  now?: Date;
  fetchImpl?: typeof fetch;
  delayMs?: number;
}

export async function runCommunityRadar(
  options: FetchRadarOptions = {},
): Promise<RadarFetchSummary> {
  const subreddits = options.subreddits ?? DEFAULT_SUBREDDITS;
  const windowHours = options.windowHours ?? DEFAULT_WINDOW_HOURS;
  const minScore = options.minScore ?? 25;
  const dryRun = options.dryRun ?? false;
  const noCache = options.noCache ?? false;
  const cachePath = options.cachePath ?? DEFAULT_CACHE_PATH;
  const now = options.now ?? new Date();
  const nowIso = now.toISOString();
  const fetchImpl = options.fetchImpl ?? fetch;
  const delayMs = options.delayMs ?? 1500;

  const queries = buildSearchQueries();
  const cache = noCache
    ? SeenQuestionsCacheSchema.parse({
        version: 1,
        updated_at: nowIso,
        seen: {},
      })
    : loadSeenCache(cachePath, nowIso);

  const warnings: string[] = [];
  const rawById = new Map<string, RawFeedEntry>();
  let queriesExecuted = 0;
  let totalEntriesFetched = 0;

  for (const subreddit of subreddits) {
    for (const query of queries) {
      const url = `https://www.reddit.com/r/${encodeURIComponent(subreddit)}/search.rss?q=${encodeURIComponent(query)}&restrict_sr=1&sort=new&t=week`;
      queriesExecuted += 1;

      try {
        const res = await fetchImpl(url, {
          headers: {
            "User-Agent": USER_AGENT,
            Accept: "application/atom+xml, application/xml, text/xml",
          },
        });

        if (!res.ok) {
          warnings.push(
            `HTTP ${res.status} fetching r/${subreddit} (${query.slice(0, 40)}...)`,
          );
        } else {
          const xml = await res.text();
          const parsed = parseRedditAtomFeed(xml, subreddit);
          totalEntriesFetched += parsed.length;
          for (const entry of parsed) {
            if (!rawById.has(entry.id)) {
              rawById.set(entry.id, entry);
            }
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        warnings.push(`Network error fetching r/${subreddit}: ${message}`);
      }

      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
  }

  let skippedSeen = 0;
  let skippedStale = 0;
  const questions: CommunityQuestion[] = [];

  for (const entry of rawById.values()) {
    if (!noCache && cache.seen[entry.id]) {
      skippedSeen += 1;
      continue;
    }

    const publishedMs = new Date(entry.publishedAt).getTime();
    const ageHours = Math.max(
      0,
      Number(((now.getTime() - publishedMs) / (1000 * 60 * 60)).toFixed(2)),
    );

    if (ageHours > windowHours) {
      skippedStale += 1;
      continue;
    }

    const combined = `${entry.title} ${entry.contentText}`;
    const matchedTrails = matchTrails(combined);
    const intent = scoreTravelerIntent(
      entry.title,
      entry.contentText,
      matchedTrails,
    );

    if (intent.score < minScore) {
      continue;
    }

    const suggestedPath = resolveSuggestedPath(
      matchedTrails,
      intent.categories,
      combined,
    );

    const validatedQuestion = CommunityQuestionSchema.parse({
      id: entry.id,
      platform: "reddit",
      subreddit: entry.subreddit,
      title: entry.title,
      url: entry.url,
      author: entry.author,
      published_at: entry.publishedAt,
      age_hours: ageHours,
      snippet: entry.contentText,
      intent_score: intent.score,
      intent_categories: intent.categories,
      intent_signals: intent.signals,
      matched_trails: matchedTrails.slice(0, 3),
      suggested_path: suggestedPath,
    });

    questions.push(validatedQuestion);
  }

  questions.sort((a, b) => {
    if (b.intent_score !== a.intent_score) {
      return b.intent_score - a.intent_score;
    }
    return a.age_hours - b.age_hours;
  });

  if (!dryRun && !noCache) {
    for (const q of questions) {
      cache.seen[q.id] = {
        url: q.url,
        platform: q.platform,
        first_seen_at: nowIso,
        title: q.title,
      };
    }
    cache.updated_at = nowIso;
    saveSeenCache(cachePath, cache);
  }

  return RadarFetchSummarySchema.parse({
    generated_at: nowIso,
    window_hours: windowHours,
    dry_run: dryRun,
    subreddits_scanned: [...subreddits],
    queries_executed: queriesExecuted,
    total_entries_fetched: totalEntriesFetched,
    skipped_seen: skippedSeen,
    skipped_stale: skippedStale,
    new_questions_count: questions.length,
    warnings,
    questions,
  });
}

function parseCliArgs(argv: string[]): FetchRadarOptions {
  const opts: FetchRadarOptions = {};

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--no-cache") {
      opts.noCache = true;
    } else if (arg === "--hours" && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed > 0) {
        opts.windowHours = parsed;
      }
      i += 1;
    } else if (arg === "--min-score" && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed >= 0) {
        opts.minScore = parsed;
      }
      i += 1;
    }
  }

  return opts;
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectExecution) {
  const cliOptions = parseCliArgs(process.argv.slice(2));
  runCommunityRadar(cliOptions)
    .then((summary) => {
      console.log(JSON.stringify(summary, null, 2));
    })
    .catch((err: unknown) => {
      console.error(
        "Community radar fetch failed:",
        err instanceof Error ? err.message : String(err),
      );
      process.exit(1);
    });
}
