import React from 'react';
import Link from '@docusaurus/Link';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import Icon from '../Icon';
import styles from './styles.module.css';

export default function ArticleGrid({posts}) {
  const {withBaseUrl} = useBaseUrlUtils();
  return (
    <div className={styles.grid}>
      {posts.map(({permalink, title, description, tags, readingTime, date, image}) => (
        <article key={permalink}>
          <Link className={styles.card} to={permalink}>
            <div className={styles.cover}>
              <img src={withBaseUrl(image || '/img/fuji.webp')} alt="" />
            </div>
            <div className={styles.meta}>
              {tags.length > 0 && <span data-topic={tags[0].label}>{tags[0].label}</span>}
              <time dateTime={date}>{date.slice(0, 10).replace(/-/g, '.')}</time>
              <span className={styles.duration}>
                <Icon name="clock" size={14} /> {Math.ceil(readingTime)} 分钟
              </span>
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
          </Link>
        </article>
      ))}
    </div>
  );
}
