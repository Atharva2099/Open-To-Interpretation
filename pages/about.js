import Layout from '../components/Layout';
import { AUTHOR } from '../utils/constants';

export default function About() {
  return (
    <Layout title="About" description={`About ${AUTHOR} and this blog`} path="/about/">
      <article className="blog-post">
        <header className="blog-post-header">
          <h1>About</h1>
        </header>
        <div className="blog-post-content">
          <p>
            I&apos;m {AUTHOR}. I want to understand what&apos;s actually going on inside models. Most of my research
            looks at why they regress or stop generalizing during training, and whether we can develop post-training
            methods that bring lost capabilities back or keep them from slipping.
          </p>
          <p>
            This blog is where I write that work up. Older posts cover machine learning projects, systems and
            algorithms.
          </p>
          <p>
            You can find the rest of my work on <a href="https://atharva2099.github.io">my portfolio</a>.
          </p>
        </div>
      </article>
    </Layout>
  );
}
