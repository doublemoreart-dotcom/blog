import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), 'utf8');
const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'));

// 這四個圖示由主站提供，是唯一允許的網域根目錄資源。
const siteIcons = ['/favicon.ico', '/favicon-96.png', '/favicon.svg', '/apple-touch-icon.png'];

test('產生必要檔案', () => {
  for (const file of ['index.html', '404.html', 'rss.xml', 'sitemap-index.xml']) {
    assert.ok(existsSync(new URL(file, dist)), `缺少 ${file}`);
  }
});

test('站內連結與資源都在 /blog/ 底下且存在', () => {
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      if (siteIcons.includes(url)) continue;
      assert.ok(url.startsWith('/blog/'), `${page}：${url} 不在 /blog/ 底下`);
      const path = decodeURIComponent(url.slice('/blog/'.length));
      const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
      assert.ok(existsSync(new URL(file, dist)), `${page}：找不到 ${url}`);
    }
  }
});

test('外部連結沒有夾帶反斜線', () => {
  for (const page of pages) assert.doesNotMatch(read(page), /href="https?:[^"]*(?:\\|%5C)/, `${page}：網址夾帶反斜線`);
});

test('頁內錨點都有對應的標題', () => {
  for (const page of pages) {
    const html = read(page);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes(`id="${decodeURIComponent(id)}"`), `${page}：找不到 #${decodeURIComponent(id)}`);
    }
  }
});

test('分類加總等於文章總數，且每篇文章都有標籤', () => {
  const count = (path) => read(path).match(/class="entry"/g)?.length ?? 0;
  const list = (dir) => pages.filter((page) => page.startsWith(`${dir}/`));
  const total = count('index.html');
  assert.equal(list('topics').reduce((sum, page) => sum + count(page), 0), total);
  assert.ok(list('tags').every((page) => count(page) > 0), '有空的標籤頁');
  const tagged = new Set(list('tags').flatMap((page) => [...read(page).matchAll(/<h4><a href="([^"]+)"/g)].map(([, url]) => url)));
  assert.equal(tagged.size, total);
});

test('列表與 RSS 收錄相同數量的文章', () => {
  const listed = read('index.html').match(/class="entry"/g)?.length ?? 0;
  const feed = read('rss.xml').match(/<item>/g)?.length ?? 0;
  assert.ok(listed > 0, '列表是空的');
  assert.equal(feed, listed);
});

test('每篇文章都能分享自己的網址，且分享縮圖存在', () => {
  const articles = [...read('index.html').matchAll(/<h4><a href="\/blog\/([^"]+)\/"/g)].map(([, slug]) => slug);
  assert.ok(articles.length > 0);
  for (const slug of articles) {
    const html = read(`${slug}/index.html`);
    const url = encodeURIComponent(`https://dinopeng.com/blog/${slug}/`);
    for (const host of ['www.facebook.com', 'social-plugins.line.me', 'www.threads.com', 'x.com', 'www.linkedin.com']) {
      assert.ok(html.split('href="').some((part) => part.startsWith(`https://${host}/`) && part.split('"')[0].includes(url)), `${slug}：缺少 ${host}`);
    }
    const image = html.match(/property="og:image" content="https:\/\/dinopeng\.com([^"]+)"/)?.[1];
    assert.ok(image, `${slug}：缺少分享縮圖`);
    if (image.startsWith('/blog/')) assert.ok(existsSync(new URL(decodeURIComponent(image.slice(6)), dist)), `${slug}：找不到 ${image}`);
  }
});

test('每一頁都使用主站圖示，非文章頁使用主站分享圖', () => {
  for (const page of pages.filter((file) => !/^google[0-9a-f]+\.html$/.test(file))) {
    const html = read(page);
    const icons = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)].map(([, url]) => url);
    assert.deepEqual(icons, siteIcons, `${page}：圖示不正確`);
    if (html.includes('property="og:type" content="website"')) {
      assert.ok(html.includes('property="og:image" content="https://dinopeng.com/assets/og-home.png"'), `${page}：分享圖不正確`);
    }
  }
});

test('每一頁都有 Google Analytics 追蹤碼', () => {
  for (const page of pages.filter((file) => !/^google[0-9a-f]+\.html$/.test(file))) {
    assert.equal(read(page).split('"G-58P1G2HS6C"').length, 2, `${page}：追蹤碼應該剛好一組`);
  }
});

test('每篇文章都有下一步可走，圖片都有替代文字，且只有第一張圖優先載入', () => {
  const articles = [...read('index.html').matchAll(/<h4><a href="\/blog\/([^"]+)\/"/g)].map(([, slug]) => slug);
  articles.forEach((slug, index) => {
    const html = read(`${slug}/index.html`);
    const more = html.slice(html.indexOf('<nav class="more"'));
    if (index > 0) assert.ok(more.includes(`class="newer" href="/blog/${articles[index - 1]}/"`), `${slug}：缺少下一篇`);
    if (index < articles.length - 1) assert.ok(more.includes(`href="/blog/${articles[index + 1]}/"`), `${slug}：缺少上一篇`);
    const related = more.match(/<li><a href="[^"]+"/g) ?? [];
    assert.equal(related.length, 3, `${slug}：相關文章應有 3 篇`);
    assert.ok(related.every((link) => !link.includes(`/blog/${slug}/"`)), `${slug}：相關文章包含自己`);

    const images = html.slice(html.indexOf('class="prose"')).match(/<img[^>]*>/g) ?? [];
    for (const image of images) assert.match(image, /alt="[^"]+"/, `${slug}：圖片缺少替代文字`);
    assert.ok(images.slice(1).every((image) => image.includes('loading="lazy"')), `${slug}：後面的圖片不該優先載入`);
  });
  assert.ok(articles.some((slug) => read(`${slug}/index.html`).includes('fetchpriority="high"')), '沒有任何主圖優先載入');
});

test('每篇文章的作者名字都連到簡介', () => {
  const articles = [...read('index.html').matchAll(/<h4><a href="\/blog\/([^"]+)\/"/g)].map(([, slug]) => slug);
  assert.ok(articles.length > 0);
  for (const slug of articles) {
    assert.match(read(`${slug}/index.html`), /<a class="author" href="\/blog\/about\/"/, `${slug}：作者名字沒有連到簡介`);
  }
});

test('首頁、分類頁與標籤頁都能篩選年份並展開全部標籤', () => {
  const tagLinks = (html) => [...(html.match(/<nav class="tags"[\s\S]*?<\/nav>/)?.[0] ?? '').matchAll(/href="([^"]+)"/g)].map(([, href]) => href);
  const all = tagLinks(read('index.html'));
  for (const page of ['index.html', 'topics/design/index.html', 'tags/web3/index.html']) {
    const html = read(page);
    const listed = [...html.matchAll(/class="year" data-year="(\d{4})"/g)].map(([, year]) => year);
    const options = [...html.matchAll(/<button type="button" value="(\d{4})"[^>]*>\d{4} <span class="count">(\d+)</g)];
    const counts = html.split('class="year" data-year="').slice(1).map((part) => part.split('class="entry"').length - 1);
    assert.ok(listed.length > 0);
    assert.deepEqual(options.map(([, year]) => year), listed, `${page}：年份選項與列表不符`);
    assert.deepEqual(options.map(([, , count]) => Number(count)), counts, `${page}：年份篇數與列表不符`);
    assert.deepEqual(tagLinks(html), all, `${page}：標籤不完整`);
  }
});

test('搜尋資料涵蓋所有文章，文章都有閱讀時間', () => {
  const home = read('index.html');
  const ids = [...home.matchAll(/class="entry"(?: hidden)? data-id="([^"]+)"/g)].map(([, id]) => id);
  const tagNav = home.match(/<nav class="tags"[\s\S]*?<\/nav>/)?.[0] ?? '';
  for (const [, href] of home.matchAll(/href="(\/blog\/tags\/[^"]+)"/g)) assert.ok(tagNav.includes(href), `搜尋裡缺少標籤 ${href}`);
  const index = JSON.parse(read('search.json'));
  assert.deepEqual(Object.keys(index).sort(), [...ids].sort());
  for (const [id, text] of Object.entries(index)) {
    assert.ok(text.length > 50, `${id}：搜尋內文太短`);
    assert.doesNotMatch(text, /https?:\/\/|<\/?[a-z]+[ >]|!\[/, `${id}：搜尋內文殘留網址或標記`);
    assert.match(read(`${id}/index.html`), /約 [1-9]\d* 分鐘/, `${id}：缺少閱讀時間`);
  }
});

test('分類、標籤與文章頁的頁首都顯示所在位置', () => {
  const skip = ['404.html', 'index.html', 'about/index.html', 'privacy/index.html'];
  for (const page of pages) {
    if (skip.includes(page) || page.startsWith('google')) continue;
    const header = read(page).match(/<header class="site-header"[\s\S]*?<\/header>/)[0];
    assert.match(header, /aria-current="true"[^>]*>文章</, `${page}：「文章」沒有亮起`);
    const [, href, label] = header.match(/Dino(?:'|&#39;)s Blog<\/a>\s*<span[^>]*>\/<\/span>\s*<a href="([^"]+)"[^>]*>([^<]+)</) ?? [];
    assert.ok(label, `${page}：頁首沒有所在位置`);
    if (/^(topics|tags)\//.test(page)) assert.equal(`${href}index.html`, `/blog/${page}`, `${page}：所在位置不符`);
    else assert.match(href, /^\/blog\/topics\//, `${page}：所在位置不是分類`);
  }
});

test('列表先顯示最新 20 篇，其餘等讀者按「繼續顯示」', () => {
  for (const page of pages.filter((file) => file === 'index.html' || /^(topics|tags)\//.test(file))) {
    const html = read(page);
    const entries = [...html.matchAll(/<li class="entry"( hidden)?/g)].map(([, hidden]) => !hidden);
    const first = Math.min(20, entries.length);
    assert.deepEqual(entries, entries.map((_, index) => index < first), `${page}：先顯示的篇數不符`);
    const [, hidden, rest] = html.match(/<button type="button" class="show-more"[^>]*?( hidden)?>繼續顯示 <span class="count">還有 (\d+) 篇/);
    assert.equal(Number(rest), entries.length - first, `${page}：剩餘篇數不符`);
    assert.equal(Boolean(hidden), entries.length <= 20, `${page}：「繼續顯示」的顯示狀態不符`);
  }
});

test('過高的主圖收成固定高度，並能打開完整圖片', () => {
  let folded = 0;
  for (const page of pages) {
    const html = read(page);
    const image = html.match(/<img data-lead[^>]*>/)?.[0];
    if (!image) continue;
    const [width, height] = ['width', 'height'].map((name) => Number(image.match(new RegExp(` ${name}="(\\d+)"`))[1]));
    const src = image.match(/ src="([^"]+)"/)[1];
    const before = html.slice(0, html.indexOf(image));
    const inGallery = before.lastIndexOf('class="gallery') > before.lastIndexOf('</div>');
    const expected = height / width > 0.8 && !inGallery;
    assert.equal(new RegExp(`<a class="fold(?: center)?" href="${src}">$`).test(before), expected, `${page}：主圖高度處理不正確`);
    assert.equal(html.includes('<dialog class="viewer"'), expected, `${page}：彈出視窗不正確`);
    if (expected) folded += 1;
  }
  assert.ok(folded > 0);
});
