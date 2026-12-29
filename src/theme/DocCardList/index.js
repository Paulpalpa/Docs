import React from 'react';
import Link from '@docusaurus/Link';
import OriginalDocCardList from '@theme-original/DocCardList';
import {useDocById} from '@docusaurus/theme-common/internal';
import Icon from '@site/src/components/Icon';
import styles from './styles.module.css';

function Note({item, number}) {
  const doc = useDocById(item.docId);
  return (
    <li>
      <Link to={item.href}>
        <span aria-hidden="true">{String(number).padStart(2, '0')}</span>
        <div>
          <h2>{doc?.title || item.label}</h2>
          {doc?.description && <p>{doc.description}</p>}
        </div>
        <Icon name="arrow" />
      </Link>
    </li>
  );
}

export default function DocCardList(props) {
  const {items, className} = props;
  if (!items?.every(item => item.type === 'link' && item.docId)) {
    return <OriginalDocCardList {...props} />;
  }
  return (
    <ol className={[styles.list, className].filter(Boolean).join(' ')}>
      {items.map((item, i) => <Note key={item.docId} item={item} number={i + 1} />)}
    </ol>
  );
}
