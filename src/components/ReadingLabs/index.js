import React, {useEffect, useReducer, useRef, useState} from 'react';
import useIsBrowser from '@docusaurus/useIsBrowser';
import styles from './styles.module.css';

export function RaceLab() {
  const ready = useIsBrowser();
  const latest = useRef(0);
  const timers = useRef([]);
  const [view, setView] = useState({status: '点击按钮，模拟先搜「图」再搜「图谱」。'});

  function cancelRun() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  useEffect(() => cancelRun, []);

  function run(fail) {
    cancelRun();
    setView({status: '已发出两次请求，当前输入为「图谱」。'});
    function search(keyword, delay, error = false) {
      const id = ++latest.current;
      const result = error ? '「' + keyword + '」请求失败' : '「' + keyword + '」的结果';
      timers.current.push(setTimeout(() => {
        const current = id === latest.current;
        setView(previous => ({
          unchecked: result,
          checked: current ? result : previous.checked,
          stale: !current,
          status: current
            ? '第二次请求先返回，两边都显示「图谱」。'
            : '第一次请求较晚' + (error ? '报错' : '返回') + '，右侧保留了「图谱」的结果。',
        }));
      }, delay));
    }
    search('图', 1600, fail);
    search('图谱', 350);
  }

  return (
    <section className={styles.lab} aria-label="请求竞态实验">
      <div className={styles.results}>
        <div data-stale={view.stale}>
          每次都写入
          <strong>{view.unchecked || '等待结果'}</strong>
        </div>
        <div>
          核对请求序号
          <strong>{view.checked || '等待结果'}</strong>
        </div>
      </div>
      <p role="status">{view.status}</p>
      <div className={styles.controls}>
        <button type="button" disabled={!ready} onClick={() => run(false)}>让旧请求晚到</button>
        <button type="button" disabled={!ready} onClick={() => run(true)}>让旧请求报错</button>
      </div>
    </section>
  );
}

const start = {past: [], current: 10, future: [], preview: null};

function history(state, {type, x}) {
  const {past, current, future, preview} = state;
  switch (type) {
    case 'undo':
      return past.length ? {
        past: past.slice(0, -1), current: past[past.length - 1],
        future: [current, ...future], preview: null,
      } : state;
    case 'redo':
      return future.length ? {
        past: [...past, current], current: future[0], future: future.slice(1), preview: null,
      } : state;
    case 'reset': return start;
    case 'preview': return {...state, preview: x};
    case 'cancel': return {...state, preview: null};
    case 'move': {
      const next = x ?? preview;
      if (next === null || next === current) return {...state, preview: null};
      return {past: [...past, current].slice(-50), current: next, future: [], preview: null};
    }
    default: return state;
  }
}

export function UndoLab() {
  const ready = useIsBrowser();
  const [{past, current, future, preview}, dispatch] = useReducer(history, start);
  const dragging = useRef(false);
  function finish(type) {
    if (!dragging.current) return;
    dragging.current = false;
    dispatch({type});
  }
  return (
    <section className={styles.lab} aria-label="撤销实验">
      <label className={styles.label}>
        节点位置 <strong>x = {preview ?? current}</strong>
        <input
          type="range" min="0" max="100" value={preview ?? current} disabled={!ready}
          onPointerDown={() => {dragging.current = true;}}
          onChange={event => dispatch({
            type: dragging.current ? 'preview' : 'move',
            x: event.target.valueAsNumber,
          })}
          onPointerUp={() => finish('move')}
          onPointerCancel={() => finish('cancel')}
          onBlur={() => finish('move')}
        />
      </label>
      <div className={styles.controls}>
        {[10, 40, 80].map(x => (
          <button key={x} type="button" disabled={!ready} onClick={() => dispatch({type: 'move', x})}>
            移到 {x}
          </button>
        ))}
      </div>
      <p role="status" className={styles.timeline}>
        {past.map((x, i) => <span key={i}>{x} → </span>)}
        <strong>{current}</strong>
        {future.map((x, i) => <span key={i}> → {x}</span>)}
      </p>
      <div className={styles.controls}>
        <button type="button" disabled={!past.length} onClick={() => dispatch({type: 'undo'})}>撤销</button>
        <button type="button" disabled={!future.length} onClick={() => dispatch({type: 'redo'})}>重做</button>
        <button type="button" disabled={!ready} onClick={() => dispatch({type: 'reset'})}>重置</button>
      </div>
    </section>
  );
}
