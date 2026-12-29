import React, {useState} from 'react';
import {nodes, call, checkRelation} from './model';
import styles from './styles.module.css';

export default function RelationLab() {
  const [edge, setEdge] = useState(call);
  const change = event => setEdge({...edge, [event.target.name]: event.target.value});
  const error = checkRelation(edge);
  const options = nodes.map(node => (
    <option key={node.id} value={node.id}>{node.name}</option>
  ));

  return (
    <div className={styles.lab}>
      <div className={styles.controls}>
        <select aria-label="起点" name="source" value={edge.source} onChange={change}>{options}</select>
        <select aria-label="关系" name="relation" value={edge.relation} onChange={change}>
          <option value="calls">调用 →</option>
          <option value="writes">写入 →</option>
        </select>
        <select aria-label="终点" name="target" value={edge.target} onChange={change}>{options}</select>
      </div>
      <code>{edge.source} — {edge.relation} → {edge.target}</code>
      <p role="status">{error ? '不通过 · ' + error : '类型匹配。这条关系是否真实存在，还需要证据。'}</p>
    </div>
  );
}
