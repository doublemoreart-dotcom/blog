import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { base, getArticles, hrefOf } from '../articles';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: 'Dino Peng 文章精選',
    description: '關於 AI、設計、團隊、社會與商業的觀察與筆記。',
    site: new URL(base, context.site).href,
    customData: '<language>zh-Hant</language>',
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.date,
      link: hrefOf(article),
      categories: [article.data.topic, ...article.data.tags],
    })),
  });
}
