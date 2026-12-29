import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import useBaseUrl from '@docusaurus/useBaseUrl';
import ArticleGrid from '@site/src/components/ArticleGrid';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import Icon from '@site/src/components/Icon';
import styles from './index.module.css';

function Section({id, title, to, more, children}) {
  return (
    <section id={id} aria-labelledby={id + '-title'} className={styles.section}>
      <div className={styles.heading}>
        <h2 id={id + '-title'}>{title}</h2>
        <Link to={to}>{more}<Icon name="arrow" size={17} /></Link>
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const {posts} = usePluginData('reading-index');
  return (
    <Layout title="Paul 的前端小站" description="记录前端开发中的实践与思考，探索 AI 应用、本体建模与图可视化。">
      <main>
        <header className={styles.hero}>
          <img className={styles.panorama} src={useBaseUrl('/img/fuji.webp')}
            width="2172" height="724" alt="" />
          <div className="site-width">
            <div className={styles.intro}>
              <p className="eyebrow" lang="en">Frontend Journal</p>
              <h1><span>Paul</span> 的前端小站</h1>
              <p className={styles.description}>
                记录前端开发中的实践与思考，<br />
                探索 AI 应用、本体建模与图可视化。
              </p>
              <div className={styles.actions}>
                <a className={styles.primary} href="#articles">
                  开始阅读 <Icon name="down" size={17} />
                </a>
                <Link to="/docs/intro"><Icon name="book" /> 知识笔记</Link>
              </div>
            </div>
          </div>
        </header>
        <div className="site-width">
          <Section id="articles" title="最新文章" more="全部文章" to="/blog">
            <ArticleGrid posts={posts.slice(0, 3)} />
          </Section>
          <Section id="features" title="专题笔记" more="全部笔记" to="/docs/intro">
            <HomepageFeatures />
          </Section>
        </div>
      </main>
    </Layout>
  );
}
