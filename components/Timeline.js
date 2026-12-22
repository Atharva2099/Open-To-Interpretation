import Link from 'next/link';
import { BASE_PATH } from '../utils/constants';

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
        const body = (
          <>
            <img
              className="post-cover"
              src={`${BASE_PATH}${post.cover || '/images/covers/default-thumb.webp'}`}
              alt=""
              width="720"
              height="378"
            />
            <div className="post-main">
              <p className="post-date">
                {formattedDate} · {post.minutes} min read
              </p>
              <h2 className="post-title">{post.title}</h2>
              <p className="post-summary">{post.summary}</p>
              <div className="post-tags">
                {post.categories.map(category => (
                  <span className="post-tag" key={category}>
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </>
        );

        return (
          <article key={post.slug} className="post-card">
            {post.external_url ? (
              <a href={post.external_url} target="_blank" rel="noreferrer" className="post-card-link">
                {body}
              </a>
            ) : (
              <Link href={`/posts/${post.slug}`} className="post-card-link">
                {body}
              </Link>
            )}
          </article>
        );
      })}
    </section>
  );
}
