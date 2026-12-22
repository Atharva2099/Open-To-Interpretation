import Link from 'next/link';

export default function PostGrid({ posts }) {
  if (posts.length === 0) {
    return (
      <section className="post-list post-list-empty" aria-live="polite">
        <p>No posts match your search or filter.</p>
      </section>
    );
  }

  return (
    <section className="post-list" aria-live="polite">
      {posts.map(post => {
        const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC'
        });

        const isResearch = post.type === 'research';
        const itemClassName = `post-row ${isResearch ? 'research' : ''}`.trim();
        const destination = post.external_url || `/posts/${encodeURIComponent(post.slug)}`;
        const isExternal = Boolean(post.external_url);

        const body = (
          <>
            <div className="post-row-content">
              <div className="post-meta">
                <div className="post-row-accent" aria-hidden="true" />
                <p className="post-date">{formattedDate}</p>
                {isResearch && <span className="research-badge">Research</span>}
              </div>

              <div className="post-main">
                <h2 className="post-title">{post.title}</h2>
                <p className="post-summary">{post.summary}</p>
                {post.categories?.length > 0 && (
                  <div className="post-tags">
                    {post.categories.map(category => (
                      <span className="post-tag" key={`${post.slug}-${category}`}>
                        {category}
                      </span>
                    ))}
                  </div>
                )}
                <span className="read-more-link">
                  Read more <span className="read-more-arrow">→</span>
                </span>
              </div>
            </div>
          </>
        );

        if (isExternal) {
          return (
            <article key={post.slug} className={itemClassName}>
              <a href={destination} target="_blank" rel="noreferrer" className="post-row-link">
                {body}
              </a>
            </article>
          );
        }

        return (
          <article key={post.slug} className={itemClassName}>
            <Link href={destination} className="post-row-link">
              {body}
            </Link>
          </article>
        );
      })}
    </section>
  );
}
