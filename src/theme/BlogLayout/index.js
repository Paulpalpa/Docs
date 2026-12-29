import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

export default function BlogLayout({children, toc}) {
  return (
    <Layout>
      <div className={styles.layout}>
        <main itemScope itemType="https://schema.org/Blog">
          <Link className={styles.back} to="/blog">← 全部文章</Link>
          {children}
        </main>
        {toc && <aside aria-label="文章目录">{toc}</aside>}
      </div>
    </Layout>
  );
}
