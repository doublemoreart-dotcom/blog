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
