/**
 * TOPICS — the V6 topic hubs (`/topics/` and `/topics/<slug>/`).
 *
 * The site already has a row of content types (essays, trade guides, build
 * notes, projects). Topics re-cut that content by subject instead of by type,
 * so a reader can start from "what am I interested in" rather than "which
 * section is this in". This is the 首页 → 栏目 → 内页 tree from the KB: every
 * item below is at most three clicks from the home page.
 *
 * Matching rules (deliberately strict — no thin listicles):
 * - only items whose tags/keywords/stack or slug really match a topic tag;
 * - Chinese tags match by containment, short ASCII tags are boundary-matched
 *   (so "AI" does not match "fair");
 * - a small alias table translates the site's English project tags/stack into
 *   the Chinese topic vocabulary;
 * - everything is de-duplicated by URL and sorted newest-first.
 *
 * Pages are zh-only (`translated={false}`) — topic names stay Chinese.
 */
import { getCollection } from 'astro:content';

export interface Topic {
  slug: string;
  title: string;
  en: string;
  /** 60–120 Chinese characters. */
  description: string;
  /** 80–150 Chinese characters. */
  intro: string;
  tags: string[];
}

export const topics: Topic[] = [
  {
    slug: 'foreign-trade',
    title: '外贸',
    en: 'Foreign trade',
    description:
      '外贸客户管理、获客渠道、报价与单证、电话和展会跟进。这里只放实际跑过的流程、话术和踩过的坑，写给刚入行的业务员和开始带团队的人。',
    intro:
      '外贸是我现在的主业。白天在孚盟做客户经理，晚上把重复的环节写成工具。这个主题按业务链路排：先找客户，再谈报价，最后把客户留在系统里，能翻得到、接得上，不编案例。',
    tags: ['外贸', '销售', '客户管理', '获客', '电话', '广交会', '报价', 'PI'],
  },
  {
    slug: 'seo',
    title: '出海建站与 SEO',
    en: 'Building & SEO',
    description:
      '出海建站、关键词、收录、外链和数据止损。把读到的建站方法先在自己这个站上试一遍，记下哪些动作有效、哪些还没做到，也记失败的部分。',
    intro:
      '这块内容来自读哥飞文章后的阅读笔记，加上我自己这个站的实践：六十多页、正文直出 HTML、IndexNow 已提交，GSC 还没验证。方法先记下来，边做边改，不假装已经跑通。',
    tags: ['SEO', '出海', '独立开发', '关键词', 'GSC', '外链', '收录'],
  },
  {
    slug: 'ai',
    title: 'AI 与工具',
    en: 'AI & tools',
    description:
      'AI 工具、MCP、自动化和本地工作流。不是工具清单，是哪些重复动作真的被接进了业务流程，以及哪里接错了、后来怎么改的。',
    intro:
      '我用 AI 的方式比较土：先找一个每天都要做的重复动作，写成 CLI 或 MCP，再接回原来的流程。这里记的是接的过程、失败的地方和还留在用的部分，不列概念，只写自己接过的。',
    tags: ['AI', 'MCP', '工具', '自动化', 'Claude', 'GPT', 'RPA'],
  },
  {
    slug: 'tennis',
    title: '网球',
    en: 'Tennis',
    description:
      '网球训练、比赛复盘和冲 3.5 的过程。从大一开始练到现在，记下练习方法、改不过来的坏习惯，以及身体和心态上真实的变化。',
    intro:
      '网球是我坚持最久的一件事，四年，每周两三次。这里写训练记录、比赛复盘和阶段目标，也写那些练了很久才改过来的动作。没有速成方法，只能拆开练，也会写停下来的那几天。',
    tags: ['网球', '训练', '费德勒', '比赛', '3.5'],
  },
  {
    slug: 'knowledge',
    title: '写作与知识管理',
    en: 'Writing & knowledge',
    description:
      '写作、日记、知识管理和复利。记录我怎么把每天冒出来的想法、笔记和经验留下来，需要的时候翻得出来、用得上，也记录哪些方法后来放弃了。',
    intro:
      '写日记和整理笔记很多年了，写作对我来说是想清楚的办法。这里放方法，也放过程：392 天日记、561 条笔记，以及其中哪些其实没用、后来停掉了，不装成体系；没用的就删掉。',
    tags: ['写作', '知识管理', '日记', '复利', '学习', '笔记'],
  },
  {
    slug: 'sales',
    title: '销售方法',
    en: 'Selling',
    description:
      'B2B 销售、电话开发、话术和报价谈判。从 2700 通电话和 3 单成交里总结出来的做法，包含没谈成的单子，尽量写具体。',
    intro:
      '销售这个主题偏方法：怎么打第一通电话、怎么回询盘、怎么报价和跟进。写的是我在孚盟实际用过的流程和话术，也会写失败的单子和原因，不写大词，也不承诺结果，先看现状。',
    tags: ['销售', 'B2B', '客户', '话术', '电话', '报价', '外贸'],
  },
];

export type TopicKind = 'post' | 'guide' | 'build' | 'project' | 'log';

export const KIND_LABELS: Record<TopicKind, string> = {
  post: '写作',
  guide: '外贸指南',
  build: '建站笔记',
  project: '项目',
  log: '日志',
};

/** A content item after collection loading, before topic filtering. */
export interface TopicSource {
  kind: TopicKind;
  title: string;
  description: string;
  href: string;
  /** YYYY-MM-DD for sorting; projects fall back to their year. */
  dateISO: string;
  /** What is shown in the right-hand meta column. */
  dateLabel: string;
  signals: string[];
}

export interface TopicItem {
  kind: TopicKind;
  kindLabel: string;
  title: string;
  description: string;
  href: string;
  dateISO: string;
  dateLabel: string;
}

/* -------------------------------------------------------------------------- */
/* Matching                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * English project tags/stack → Chinese topic vocabulary. Only used for
 * matching; nothing here is displayed.
 */
const TAG_ALIASES: Record<string, string[]> = {
  外贸: ['trade', 'foreign', 'export', 'fuma', 'customs'],
  销售: ['sales', 'selling', 'deal'],
  客户管理: ['crm', 'customer', 'customers'],
  客户: ['customer', 'crm', 'client'],
  获客: ['lead', 'leads', 'prospecting', 'outreach'],
  电话: ['call', 'calls', 'cold'],
  广交会: ['canton', 'fair'],
  报价: ['quote', 'quotation', 'pi', 'pricing'],
  PI: ['pi', 'proforma'],
  SEO: ['seo', 'gsc', 'search'],
  出海: ['launch', 'build', 'overseas'],
  独立开发: ['indie', 'solo', 'build'],
  关键词: ['keyword', 'keywords'],
  GSC: ['gsc', 'search-console'],
  外链: ['link', 'links', 'backlink'],
  收录: ['index', 'indexing'],
  AI: ['ai', 'llm', 'gpt', 'claude', 'mcp'],
  工具: ['tool', 'tools', 'cli', 'mcp'],
  自动化: ['automation', 'rpa', 'agent', 'agents'],
  MCP: ['mcp'],
  Claude: ['claude'],
  GPT: ['gpt', 'openai'],
  RPA: ['rpa'],
  网球: ['tennis'],
  训练: ['training', 'practice'],
  比赛: ['match', 'matches', 'competition'],
  费德勒: ['federer'],
  写作: ['writing', 'essay', 'essays'],
  知识管理: ['pkm', 'knowledge', 'obsidian', 'notes'],
  日记: ['diary', 'journal'],
  复利: ['compounding'],
  学习: ['learning', 'study'],
  笔记: ['notes', 'note'],
  B2B: ['b2b', 'business'],
  话术: ['script', 'scripts', 'pitch'],
};

const CJK = /[\u3400-\u9fff]/;

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/** True when one signal (tag/keyword/slug token) matches the topic tag. */
function signalMatches(signal: string, tag: string): boolean {
  const s = normalize(signal);
  const t = normalize(tag);
  if (!s || !t) return false;
  if (s === t) return true;

  // ASCII tags are matched as whole tokens: "AI" must not match "fair",
  // "link" must not match "linkedin"; "PI" still matches "pi 形式发票".
  if (!CJK.test(t) && /^[a-z0-9.+&-]+$/i.test(t)) {
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(s);
  }

  // Chinese tags are matched by containment: 外贸 in 外贸客户管理系统.
  return s.includes(t);
}

function tagVariants(tag: string): string[] {
  const aliases = TAG_ALIASES[tag] ?? [];
  return [tag, ...aliases];
}

export function matchesTopic(topic: Topic, item: TopicSource): boolean {
  for (const tag of topic.tags) {
    for (const variant of tagVariants(tag)) {
      if (item.signals.some((signal) => signalMatches(signal, variant))) return true;
    }
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Aggregation                                                                */
/* -------------------------------------------------------------------------- */

/** Cut a description down to roughly one sentence, without mid-word cuts. */
export function oneLine(text: string, max = 88): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const sentence = clean.split(/(?<=[。！？])/)[0] ?? clean;
  if (sentence.length <= max) return sentence;
  const hard = clean.slice(0, max);
  const cut = Math.max(hard.lastIndexOf('，'), hard.lastIndexOf('；'), hard.lastIndexOf(' '));
  return `${(cut > max * 0.6 ? hard.slice(0, cut) : hard).trim()}…`;
}

export function collectTopicItems(sources: TopicSource[], topic: Topic): TopicItem[] {
  const seen = new Set<string>();
  const items: TopicItem[] = [];
  for (const source of sources) {
    if (seen.has(source.href)) continue;
    if (!matchesTopic(topic, source)) continue;
    seen.add(source.href);
    items.push({
      kind: source.kind,
      kindLabel: KIND_LABELS[source.kind],
      title: source.title,
      description: oneLine(source.description),
      href: source.href,
      dateISO: source.dateISO,
      dateLabel: source.dateLabel,
    });
  }
  return items.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

export function countTopicItems(sources: TopicSource[], topic: Topic): number {
  const seen = new Set<string>();
  for (const source of sources) {
    if (seen.has(source.href)) continue;
    if (matchesTopic(topic, source)) seen.add(source.href);
  }
  return seen.size;
}

export function kindCounts(items: TopicItem[]): Record<TopicKind, number> {
  const counts: Record<TopicKind, number> = { post: 0, guide: 0, build: 0, project: 0, log: 0 };
  for (const item of items) counts[item.kind] += 1;
  return counts;
}

export function otherTopics(slug: string): Topic[] {
  return topics.filter((topic) => topic.slug !== slug);
}

/* -------------------------------------------------------------------------- */
/* Collection loading                                                         */
/* -------------------------------------------------------------------------- */

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function zhSlug(id: string): string {
  const parts = id.split('/');
  return parts.length > 1 ? parts.slice(1).join('/') : id;
}

/**
 * Load every content type once and turn it into the common TopicSource shape.
 * Build notes are explicitly optional while the V6 collection is still being
 * written, so a missing/empty collection returns [] instead of failing.
 */
export async function getTopicSources(): Promise<TopicSource[]> {
  const [posts, guides, projects] = await Promise.all([
    getCollection('posts', ({ data }) => !data.draft),
    getCollection('guides', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
  ]);

  interface BuildNoteLike {
    id: string;
    data: { title: string; description: string; updated: Date; keywords: string[] };
  }
  let buildNotes: BuildNoteLike[] = [];
  try {
    buildNotes = await getCollection('build', ({ data }) => !data.draft);
  } catch {
    buildNotes = [];
  }

  interface LogLike {
    id: string;
    data: { title: string; description: string; date: Date; series: string; keywords: string[] };
  }
  let logs: LogLike[] = [];
  try {
    logs = await getCollection('log', ({ data }) => !data.draft);
  } catch {
    logs = [];
  }

  const sources: TopicSource[] = [];

  for (const entry of posts) {
    if (!String(entry.id).startsWith('zh/')) continue;
    const slug = zhSlug(String(entry.id));
    const date = entry.data.updated ?? entry.data.date;
    sources.push({
      kind: 'post',
      title: entry.data.title,
      description: entry.data.description,
      href: `/writing/${slug}/`,
      dateISO: isoDay(date),
      dateLabel: isoDay(date).replaceAll('-', '.'),
      signals: [...entry.data.tags, ...slug.split('-'), slug],
    });
  }

  for (const entry of guides) {
    const slug = String(entry.id);
    sources.push({
      kind: 'guide',
      title: entry.data.title,
      description: entry.data.description,
      href: `/foreign-trade/${slug}/`,
      dateISO: isoDay(entry.data.updated),
      dateLabel: isoDay(entry.data.updated).replaceAll('-', '.'),
      signals: [...entry.data.keywords, ...slug.split('-'), slug],
    });
  }

  for (const entry of buildNotes) {
    const slug = String(entry.id);
    sources.push({
      kind: 'build',
      title: entry.data.title,
      description: entry.data.description,
      href: `/build/${slug}/`,
      dateISO: isoDay(entry.data.updated),
      dateLabel: isoDay(entry.data.updated).replaceAll('-', '.'),
      signals: [...entry.data.keywords, ...slug.split('-'), slug],
    });
  }

  for (const entry of logs) {
    const slug = String(entry.id);
    const date = isoDay(entry.data.date);
    sources.push({
      kind: 'log',
      title: entry.data.title,
      description: entry.data.description,
      href: `/log/${slug}/`,
      dateISO: date,
      dateLabel: date.replaceAll('-', '.'),
      signals: [...entry.data.keywords, entry.data.series, ...slug.split('-'), slug],
    });
  }

  for (const entry of projects) {
    if (!String(entry.id).startsWith('zh/')) continue;
    const slug = zhSlug(String(entry.id));
    const year = entry.data.year;
    sources.push({
      kind: 'project',
      title: entry.data.title,
      description: entry.data.tagline,
      href: `/works/${slug}/`,
      dateISO: `${year}-01-01`,
      dateLabel: String(year),
      signals: [...entry.data.tags, ...entry.data.stack, ...slug.split('-'), slug],
    });
  }

  return sources;
}
