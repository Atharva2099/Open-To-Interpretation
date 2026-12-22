// Adds the sitemap, RSS feed and redirects for renamed posts to the exported site.
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const SITE_URL = 'https://atharva2099.github.io/Open-To-Interpretation';
const OUT = path.join(__dirname, '..', 'out');
const POSTS = path.join(__dirname, '..', 'posts');

const RENAMED = {
  'Are Political Probes Polyglots': 'political-probes',
  'Building a Simple Shell in C': 'shell-in-c',
  'Easy Quizzes': 'easyquizzes',
  'Getting Started with Trip AI Your LLM Powered Travel Companion': 'trip-ai',
  'Leetcode 36 Valid Sudoku': 'valid-sudoku',
  'Monte Carlo Simulation For N Queens Problem': 'n-queens-monte-carlo'
};

const escape = text =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const posts = fs
  .readdirSync(POSTS)
  .filter(name => name.endsWith('.md'))
  .map(name => ({ url: `${SITE_URL}/posts/${name.slice(0, -3)}/`, ...matter(fs.readFileSync(path.join(POSTS, name), 'utf8')).data }))
  .filter(post => post.status !== 'wip')
  .sort((a, b) => new Date(b.date) - new Date(a.date));

const urls = [`${SITE_URL}/`, `${SITE_URL}/about/`, ...posts.map(post => post.url)];
fs.writeFileSync(
  path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`
);

fs.writeFileSync(
  path.join(OUT, 'feed.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Open to Interpretation</title>
<link>${SITE_URL}/</link>
<description>Notes on mechanistic interpretability</description>
${posts
  .map(
    post =>
      `<item><title>${escape(post.title)}</title><link>${post.url}</link><guid>${post.url}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escape(post.summary)}</description></item>`
  )
  .join('\n')}
</channel></rss>
`
);

for (const [from, to] of Object.entries(RENAMED)) {
  const url = `${SITE_URL}/posts/${to}/`;
  const dir = path.join(OUT, 'posts', from);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${url}"><a href="${url}">This post has moved</a>\n`
  );
}
