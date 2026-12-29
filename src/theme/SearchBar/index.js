import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {usePluginData} from '@docusaurus/useGlobalData';
import {useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import Icon from '@site/src/components/Icon';
import styles from './styles.module.css';

function matches(item, words) {
  const fields = [item.title, item.label, item.topic, item.description, ...(item.tags || []).map(tag => tag.label)];
  const text = fields.join(' ').toLowerCase();
  return words.every(word => text.includes(word));
}

export default function SearchBar() {
  const ready = useIsBrowser();
  const dialog = useRef(null);
  const input = useRef(null);
  const {shown, toggle} = useNavbarMobileSidebar();
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const {posts, notes} = usePluginData('reading-index');
  const words = query.toLowerCase().trim().split(/\s+/);
  const results = visible ? [...posts, ...notes].filter(item => matches(item, words)) : [];

  function open() {
    setVisible(true);
    dialog.current.showModal();
    input.current.focus();
  }
  useEffect(() => {
    function shortcut(event) {
      if (event.key === 'Escape' && shown && !dialog.current.open) toggle();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (shown) toggle();
        open();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [shown, toggle]);

  function navigate(event) {
    const links = [...dialog.current.querySelectorAll('a')];
    const index = links.indexOf(document.activeElement);
    if (event.key === 'Enter' && document.activeElement === input.current && !event.nativeEvent.isComposing) {
      links[0]?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const target = links[index + (event.key === 'ArrowDown' ? 1 : -1)];
      (target || input.current).focus();
    }
  }

  return (
    <>
      <button type="button" className={styles.trigger} aria-label="搜索文章和笔记" disabled={!ready} onClick={open}>
        <Icon name="search" size={17} /><span>搜索</span><kbd>Ctrl K</kbd>
      </button>
      <dialog ref={dialog} className={styles.panel} aria-label="搜索文章和笔记"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
        onClose={() => { setVisible(false); setQuery(''); }} onKeyDown={navigate}>
        <div className={styles.field}>
          <Icon name="search" size={21} />
          <input ref={input} type="search" value={query} aria-label="搜索标题、摘要和标签"
            placeholder="搜索标题、摘要和标签" onChange={event => setQuery(event.target.value)} />
          <button type="button" onClick={() => dialog.current.close()}>关闭</button>
        </div>
        <div className={styles.results}>
          <p role="status">{results.length ? `共 ${results.length} 条结果` : '没有找到匹配的内容，试试其他关键词。'}</p>
          {results.map(item => (
            <Link key={item.permalink} to={item.permalink} onClick={() => dialog.current.close()}>
              <small>{item.date ? '文章' : '笔记'}</small>{item.title}
            </Link>
          ))}
        </div>
      </dialog>
    </>
  );
}
