import React from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import Icon from '../Icon';
import styles from './styles.module.css';

export default function NotesDirectory() {
  const {sections} = usePluginData('reading-index');
  return (
    <nav aria-label="专题与笔记" className={styles.directory}>
      {sections.map(({label, permalink, description, icon, links}) => (
        <section key={permalink}>
          <Link className={styles.heading} to={permalink}>
            <Icon name={icon} size={22} />
            {label}
            <span>{links.length} 篇</span>
            <Icon name="arrow" size={16} />
          </Link>
          <p>{description}</p>
          <ol>
            {links.map(link => <li key={link.permalink}><Link to={link.permalink}>{link.label}</Link></li>)}
          </ol>
        </section>
      ))}
    </nav>
  );
}
