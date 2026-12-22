import Link from 'next/link';
import Layout from '../../components/Layout';
import SectionRail from '../../components/SectionRail';
import { BASE_PATH } from '../../utils/constants';
import { getPost, getPostSlugs, getPublishedPosts, renderMarkdown } from '../../lib/posts';
import { createYouTubeEmbed } from '../../utils/youtube';

function stripLeadingH1(markdown) {
  const lines = markdown.split('\n');
  const firstContentLine = lines.findIndex(line => line.trim() !== '');

  if (firstContentLine !== -1 && /^#\s+/.test(lines[firstContentLine])) {
    lines.splice(firstContentLine, 1);

    while (firstContentLine < lines.length && lines[firstContentLine].trim() === '') {
      lines.splice(firstContentLine, 1);
    }
  }

  return lines.join('\n');
}

export default function Post({ postData, newer, older }) {
  // Format the date
  const formattedDate = new Date(postData.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });

  return (
    <Layout title={postData.title} description={postData.summary || undefined} image={postData.image} path={`/posts/${postData.slug}/`}>
      <article className="blog-post">
        <header className="blog-post-header">
          <h1>{postData.title}</h1>
          <div className="text-muted">{formattedDate} · {postData.minutes} min read</div>

          {postData.categories && postData.categories.length > 0 && (
            <div className="timeline-categories">
              {postData.categories.map((category, idx) => (
                <span key={category}>
                  <Link
                    href={`/?category=${encodeURIComponent(category)}`}
                    className="timeline-category"
                  >
                    {category}
                  </Link>
                  {idx < postData.categories.length - 1 && <span className="category-separator">•</span>}
                </span>
              ))}
            </div>
          )}

          {postData.summary ? <p className="blog-summary">{postData.summary}</p> : null}
        </header>

        {postData.image && (
          <img className="post-hero" src={`${BASE_PATH}${postData.image}`} alt="" width="1200" height="630" />
        )}

        {postData.toc.length >= 3 && <SectionRail sections={postData.toc} />}

        {postData.toc.length >= 5 && (
          <details className="toc">
            <summary>Contents</summary>
            <ol>
              {postData.toc.map(item => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.text}</a>
                </li>
              ))}
            </ol>
          </details>
        )}

        <div className="blog-post-content" dangerouslySetInnerHTML={{ __html: postData.htmlContent }} />

        <footer className="blog-post-footer">
          {(newer || older) && (
            <nav className="post-nav" aria-label="More posts">
              {older && (
                <Link href={`/posts/${older.slug}`}>
                  <span>Older</span>
                  {older.title}
                </Link>
              )}
              {newer && (
                <Link href={`/posts/${newer.slug}`} className="post-nav-newer">
                  <span>Newer</span>
                  {newer.title}
                </Link>
              )}
            </nav>
          )}
          <Link href="/" className="back-link">
            All posts
          </Link>
        </footer>
      </article>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: getPostSlugs().map(slug => ({ params: { slug } })),
    fallback: false
  };
}

export async function getStaticProps({ params }) {
  const { content, text, ...post } = getPost(params.slug);

  // Replace YouTube links with embeds, leaving existing iframes alone
  const markdown = stripLeadingH1(content).replace(
    /(?<!["'])https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)([a-zA-Z0-9_-]+)(?:\?[^&\s]*)?/g,
    (match, videoId) => createYouTubeEmbed(`https://youtube.com/watch?v=${videoId}`)
  );
  const { html, toc } = renderMarkdown(markdown);

  const posts = getPublishedPosts();
  const index = posts.findIndex(item => item.slug === params.slug);
  const link = item => (item ? { slug: item.slug, title: item.title } : null);

  return {
    props: {
      postData: { ...post, htmlContent: html, toc },
      newer: index > 0 ? link(posts[index - 1]) : null,
      older: index >= 0 ? link(posts[index + 1]) : null
    }
  };
}
