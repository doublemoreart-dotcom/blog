import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'articles'>;

export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const hrefOf = (article: Article) => article.data.externalUrl ?? `${base}${article.id}/`;

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
