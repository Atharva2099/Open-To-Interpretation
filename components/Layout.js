import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';
import { AUTHOR, BASE_PATH, SITE_NAME, SITE_URL } from '../utils/constants';

export default function Layout({ children, title, description, image, path = '/' }) {
  const pageTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  const pageDescription = description || `${SITE_NAME}: notes on mechanistic interpretability`;
  const shareImage = `${SITE_URL}${image || '/images/share.jpg'}`;

  useEffect(() => {
    function addCopyButtons() {
      document.querySelectorAll('.code-copy-btn').forEach(button => button.remove());
      const codeBlocks = document.querySelectorAll('.blog-post pre');

      codeBlocks.forEach(block => {
        if (window.getComputedStyle(block).position !== 'relative') {
          block.style.position = 'relative';
        }

        const button = document.createElement('button');
        button.className = 'code-copy-btn';
        button.textContent = 'Copy';
        button.setAttribute('aria-label', 'Copy code to clipboard');

        button.addEventListener('click', event => {
          event.stopPropagation();
          const code = block.querySelector('code')?.innerText || '';

          navigator.clipboard.writeText(code)
            .then(() => {
              button.textContent = 'Copied!';
              setTimeout(() => {
                button.textContent = 'Copy';
              }, 2000);
            })
            .catch(() => {
              button.textContent = 'Error!';
              setTimeout(() => {
                button.textContent = 'Copy';
              }, 2000);
            });
        });

        block.appendChild(button);
      });
    }

    addCopyButtons();

    return () => {
      document.querySelectorAll('.code-copy-btn').forEach(button => button.remove());
    };
  }, [title]);

  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content={path.startsWith('/posts/') ? 'article' : 'website'} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:url" content={`${SITE_URL}${path}`} />
        <meta property="og:image" content={shareImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#14100e" />
        <meta name="author" content={AUTHOR} />
        <link rel="alternate" type="application/rss+xml" title={SITE_NAME} href={`${BASE_PATH}/feed.xml`} />
      </Head>

      <div className="site-shell">
        <div className="margin-texture" aria-hidden="true" />
        <header className={`site-header${title ? ' site-header-compact' : ''}`}>
          <img className="masthead-art" src={`${BASE_PATH}/images/masthead.webp`} alt="" />
          <div className="container site-header-inner">
            <Link href="/" className="brand-link">
              <span className="brand-name">Open to Interpretation</span>
            </Link>
            <p className="brand-tagline">notes on mechanistic interpretability</p>
          </div>
        </header>

        <main className="container site-main">{children}</main>

        <footer className="site-footer">
          <div className="container site-footer-inner">
            <p className="footer-copy">© {new Date().getFullYear()} {AUTHOR}</p>
            <nav className="footer-links" aria-label="External links">
              <Link href="/about">About</Link>
              <a href={`${BASE_PATH}/feed.xml`}>RSS</a>
              <a href="https://github.com/Atharva2099" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://huggingface.co/Atharva2099" target="_blank" rel="noreferrer">HuggingFace</a>
              <a href="https://atharva2099.github.io" target="_blank" rel="noreferrer">Portfolio</a>
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
