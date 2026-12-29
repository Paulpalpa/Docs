import React from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import Icon from '../Icon';
import styles from './styles.module.css';

export default function HomepageFeatures() {
  const {sections} = usePluginData('reading-index');
  return (
    <div className={styles.topics}>
      {sections.map(({icon, label, summary, permalink}) => (
        <Link key={permalink} to={permalink}>
          <Icon name={icon} size={24} />
          <div>
            <h3>{label}</h3>
            <p>{summary}</p>
          </div>
          <Icon name="arrow" />
        </Link>
      ))}
    </div>
  );
}
