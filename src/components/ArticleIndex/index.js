import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import ArticleGrid from '../ArticleGrid';
import styles from './styles.module.css';

export default function ArticleIndex({tag}) {
  const {posts} = usePluginData('reading-index');
  const tags = [...new Map(posts.flatMap(post =>
    post.tags.map(item => [item.permalink, item.label])
  ))];
  const filtered = tag
    ? posts.filter(post => post.tags.some(item => item.label === tag.label))
    : posts;
  const title = tag ? tag.label : '全部文章';
  return (
    <Layout title={title} description="按主题阅读 Paul 的前端技术文章。">
      <main className={'site-width ' + styles.list}>
        <p className="eyebrow" lang="en">Articles</p>
        <h1>{title}</h1>
        <nav aria-label="按主题浏览">
          <Link to="/blog" aria-current={!tag ? 'page' : undefined}>全部</Link>
          {tags.map(([to, label]) => (
            <Link key={to} to={to} aria-current={tag?.label === label ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <ArticleGrid posts={filtered} />
      </main>
    </Layout>
  );
}
