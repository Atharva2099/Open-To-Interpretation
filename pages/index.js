import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import SearchBar from '../components/SearchBar';
import PostGrid from '../components/Timeline';
import Layout from '../components/Layout';
import { getPublishedPosts } from '../lib/posts';

const BUCKETS = [
  {
    name: 'Interpretability',
    members: ['interpretability', 'mechanistic interpretability', 'mech interp']
  },
  {
    name: 'Research',
    members: ['research', 'rl', 'llm', 'distillation', 'rppg', 'rag', 'machine learning', 'ai']
  },
  {
    name: 'Projects',
    members: ['projects', 'project', 'hackathon', 'demo', 'build', 'react']
  },
  {
    name: 'Explainers',
    members: ['explainers', 'tutorial', 'walkthrough', 'how-to', 'how to', 'guide']
  },
  {
    name: 'Algorithms',
    members: ['algorithms', 'leetcode', 'dsa', 'data structure and algorithms', 'monte carlo', 'backtracking', 'n-queens']
  },
  {
    name: 'Systems',
    members: ['systems', 'c', 'os', 'operating systems', 'low-level', 'low level', 'networking', 'programming']
  }
];

function postMatchesBucket(post, selectedBucket) {
  if (!selectedBucket) return true;
  const bucket = BUCKETS.find(item => item.name === selectedBucket);
  if (!bucket) return true;

  const categorySet = new Set((post.categories || []).map(category => String(category).toLowerCase().trim()));
  return bucket.members.some(member => categorySet.has(member));
}

function postMatchesCategory(post, selectedCategory) {
  if (!selectedCategory) return true;

  const bucketExists = BUCKETS.some(bucket => bucket.name === selectedCategory);
  if (bucketExists) {
    return postMatchesBucket(post, selectedCategory);
  }

  const normalizedSelectedCategory = selectedCategory.toLowerCase().trim();
  return (post.categories || []).some(category => String(category).toLowerCase().trim() === normalizedSelectedCategory);
}

export async function getStaticProps() {
  const posts = getPublishedPosts().map(({ content, ...post }) => ({ ...post, text: post.text.toLowerCase() }));

  return {
    props: {
      posts,
      buckets: BUCKETS.map(bucket => bucket.name).filter(name => posts.some(post => postMatchesBucket(post, name)))
    }
  };
}

export default function Home({ posts, buckets }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    if (!router.isReady) return;
    const category = typeof router.query.category === 'string' ? router.query.category : '';
    if (category) {
      setSelectedCategory(category);
      return;
    }
    setSelectedCategory('');
  }, [router.isReady, router.query.category]);

  const filteredPosts = useMemo(() => {
    const terms = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);

    return posts.filter(post => {
      const haystack = `${post.title} ${post.summary} ${post.categories.join(' ')}`.toLowerCase() + ` ${post.text}`;
      const matchesSearch = terms.every(term => haystack.includes(term));

      const matchesCategory = postMatchesCategory(post, selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [posts, searchQuery, selectedCategory]);

  const handleCategoryChange = category => {
    setSelectedCategory(category);

    const query = category ? { category } : {};
    router.replace(
      {
        pathname: '/',
        query
      },
      undefined,
      { shallow: true }
    );
  };

  return (
    <Layout>
      <h1 className="sr-only">All posts</h1>

      <section className="home-toolbar">
        <SearchBar onSearch={setSearchQuery} initialValue={searchQuery} />

        <nav className="filter-bar" aria-label="Filter posts by category">
          <button
            type="button"
            className="filter-pill"
            aria-pressed={selectedCategory === ''}
            onClick={() => handleCategoryChange('')}
          >
            All
          </button>
          {buckets.map(bucket => (
            <button
              key={bucket}
              type="button"
              className="filter-pill"
              aria-pressed={selectedCategory === bucket}
              onClick={() => handleCategoryChange(bucket)}
            >
              {bucket}
            </button>
          ))}
          {selectedCategory && !buckets.includes(selectedCategory) && (
            <button
              type="button"
              className="filter-pill"
              aria-pressed="true"
              aria-label={`Remove filter: ${selectedCategory}`}
              onClick={() => handleCategoryChange('')}
            >
              {selectedCategory} ×
            </button>
          )}
        </nav>
      </section>

      <PostGrid posts={filteredPosts} />
    </Layout>
  );
}
