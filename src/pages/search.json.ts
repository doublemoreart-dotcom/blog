import { getArticles, plainText } from '../articles';

/** 搜尋用的內文，讀者點進搜尋框時才下載。 */
export async function GET() {
  const articles = await getArticles();
  return Response.json(Object.fromEntries(articles.map((article) => [article.id, plainText(article)])));
}
