import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';

export default function Layout({ children, title, description }) {
  const pageTitle = title ? `${title} · Open to Interpretation` : 'Open to Interpretation';
  const pageDescription = description || 'Open to Interpretation: notes on mechanistic interpretability';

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

    function wrapTables() {
      document.querySelectorAll('.blog-post-content table').forEach(table => {
        if (table.parentElement?.classList.contains('table-scroll')) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'table-scroll';
        wrapper.setAttribute('tabindex', '0');
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      });
    }

    wrapTables();

    return () => {
      document.querySelectorAll('.code-copy-btn').forEach(button => button.remove());
      document.querySelectorAll('.table-scroll').forEach(wrapper => {
        const table = wrapper.querySelector('table');
        if (table) wrapper.replaceWith(table);
      });
    };
  }, []);

  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content={title ? 'article' : 'website'} />
      </Head>

      <div className="site-shell">
        <header className="site-header">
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
            <p className="footer-copy">© {new Date().getFullYear()} Open to Interpretation</p>
            <nav className="footer-links" aria-label="External links">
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
