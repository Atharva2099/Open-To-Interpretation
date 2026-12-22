// File: /lib/posts.js
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import { BASE_PATH } from '../utils/constants';
import hljs from 'highlight.js/lib/core';

import python from 'highlight.js/lib/languages/python';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import plaintext from 'highlight.js/lib/languages/plaintext';

hljs.registerLanguage('python', python);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);

// Create markdown parser with custom highlighting
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return '<pre class="hljs"><code>' +
               hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
               '</code></pre>';
      } catch (__) {}
    }
    return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
  }
});

const POSTS_DIR = path.join(process.cwd(), 'posts');

function slugify(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

// Read width and height from local PNG, JPEG and WebP files so images reserve their space
function imageSize(src) {
  const file = path.join(process.cwd(), 'public', src);
  if (!fs.existsSync(file)) throw new Error(`Image not found: ${src}`);
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
    return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

md.renderer.rules.image = (tokens, idx, options, env) => {
  const token = tokens[idx];
  const src = token.attrGet('src');
  const local = src.startsWith('/');
  const url = md.utils.escapeHtml(local ? `${BASE_PATH}${src}` : src);
  // Remote images give their size as a title: ![alt](https://... "1200x630")
  const size = local ? imageSize(src) : /^\d+x\d+$/.test(token.attrGet('title') || '') ? token.attrGet('title').split('x') : null;
  const dimensions = size ? ` width="${size[0]}" height="${size[1]}"` : '';
  const invert = token.attrGet('title') === 'invert' ? ' class="invert"' : '';
  const loading = env.images++ === 0 ? '' : ' loading="lazy"';
  return `<a class="image-link" href="${url}" target="_blank" rel="noreferrer"><img src="${url}" alt="${md.utils.escapeHtml(token.content)}"${dimensions}${invert}${loading} /></a>`;
};

md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const text = tokens[idx + 1].children
    .filter(child => child.type === 'text' || child.type === 'code_inline')
    .map(child => child.content)
    .join('');
  const base = slugify(text) || 'section';
  env.ids[base] = (env.ids[base] || 0) + 1;
  const id = env.ids[base] === 1 ? base : `${base}-${env.ids[base]}`;
  token.attrSet('id', id);
  if (token.tag === 'h2') env.toc.push({ id, text });
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.heading_close = (tokens, idx) => {
  const id = tokens[idx - 2].attrGet('id');
  return ` <a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a></${tokens[idx].tag}>\n`;
};

md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';

/**
 * Render markdown to HTML and collect its h2 headings.
 * An image followed by an all-italic paragraph becomes a figure with a caption.
 */
export function renderMarkdown(content) {
  const env = { images: 0, ids: {}, toc: [] };
  const html = md
    .render(content, env)
    .replace(
      /<p>(<a class="image-link"[^>]*><img[^>]*><\/a>)<\/p>(?:\s*<p><em>((?:(?!<\/?em>|<\/p>)[\s\S])*)<\/em><\/p>)?/g,
      (match, image, caption) =>
        `<figure>${image}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`
    )
    // A paragraph that is entirely bold is a figure title, an equation or a key takeaway
    .replace(/<p><strong>((?:(?!<\/?strong>|<\/p>)[\s\S])*)<\/strong><\/p>/g, (match, text) => {
      if (/^Figure \d/.test(text)) return `<p class="figure-title">${text}</p>`;
      if (text.includes('=') && /[ℒΣ]|<sub>/.test(text)) return `<p class="equation">${text}</p>`;
      return text.endsWith('.') ? `<p class="takeaway">${text}</p>` : match;
    });
  return { html, toc: env.toc };
}

function toPlainText(markdown) {
  return markdown
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*`>|_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getPostSlugs() {
  return fs.readdirSync(POSTS_DIR).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3));
}

export function getPost(slug) {
  const { data, content } = matter(fs.readFileSync(path.join(POSTS_DIR, `${slug}.md`), 'utf8'));
  const text = toPlainText(content);
  return {
    slug,
    content,
    text,
    title: data.title || slug,
    date: new Date(data.date).toISOString().split('T')[0],
    categories: (data.categories || []).map(category => String(category).trim()),
    summary: data.summary || '',
    image: data.image && !data.image.endsWith('default.jpg') ? data.image : null,
    cover: data.cover || null,
    external_url: data.external_url || null,
    wip: data.status === 'wip',
    minutes: Math.max(1, Math.round(text.split(' ').length / 220))
  };
}

// Published posts, newest first. Posts with "status: wip" are left out.
export function getPublishedPosts() {
  return getPostSlugs()
    .map(getPost)
    .filter(post => !post.wip)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
