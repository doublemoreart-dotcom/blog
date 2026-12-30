import { getCollection, type CollectionEntry } from 'astro:content';
import { tags, topics, type Tag, type Topic } from './taxonomy';

export type Article = CollectionEntry<'articles'>;

export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const hrefOf = (article: Article) => `${base}${article.id}/`;

export const topicHref = (topic: Topic) => `${base}topics/${topics[topic]}/`;
export const tagHref = (tag: Tag) => `${base}tags/${tags[tag]}/`;

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** 文章第一張圖的檔名，用來產生分享縮圖。 */
export const coverOf = (article: Article) => article.body?.match(/\.\/images\/([^)"'\s]+)/)?.[1];

/** 相關文章：共同標籤多的優先，其次同分類，再來是日期接近的。內文已經連到的不重複列出。 */
export function relatedTo(article: Article, others: Article[], limit = 3): Article[] {
  const { tags, topic, date } = article.data;
  const score = ({ data }: Article) => 2 * data.tags.filter((tag) => tags.includes(tag)).length + Number(data.topic === topic);
  const distance = ({ data }: Article) => Math.abs(data.date.valueOf() - date.valueOf());
  return others
    .filter((other) => other.id !== article.id && !article.body?.includes(`../${other.id}/`) && score(other) > 0)
    .sort((a, b) => score(b) - score(a) || distance(a) - distance(b))
    .slice(0, limit);
}

/** 列表與文末導覽顯示的標題。 */
export const listTitle = ({ data }: Article) => data.listTitle ?? data.title;

/** 內文的純文字：去掉圖片、網址與排版符號，供搜尋與估算閱讀時間使用。 */
export const plainText = (article: Article) =>
  (article.body ?? '')
    .replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\]\(<[^>]*>\)|\]\([^)]*\)/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/[^\s)>\]]+/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\\(?=\s)|\\(?=[^\w\s])|[*_`[\]]|^\s*(?:#{1,6}|>|-|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

/** 估算閱讀分鐘數：中文每分鐘約 400 字，英文每分鐘約 220 字。 */
export function readingMinutes(article: Article): number {
  const text = plainText(article);
  const han = text.match(/\p{Script=Han}/gu)?.length ?? 0;
  const words = text.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  return Math.max(1, Math.round(han / 400 + words / 220));
}
