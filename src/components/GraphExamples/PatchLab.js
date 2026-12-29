import React, {useState} from 'react';
import {call, write, nodes, checkRelation} from './model';
import styles from './styles.module.css';

const draft = {version: 7, op: 'addEdge', ...call};
const examples = [
  ['正确提案', draft],
  ['类型错误', {...draft, target: 'ordersDb'}],
  ['重复连线', {...draft, ...write}],
  ['版本过期', {...draft, version: 6}],
];

function preview(text) {
  let patch;
  try {
    patch = JSON.parse(text);
  } catch {
    return '无法解析 JSON，请检查引号和逗号。';
  }
  if (!patch || Object.keys(patch).sort().join() !== 'op,relation,source,target,version' ||
      patch.op !== 'addEdge' || !Number.isInteger(patch.version) ||
      ![patch.source, patch.target, patch.relation].every(v => typeof v === 'string')) {
    return '提案格式不符，只能提交规定的五个字段和 addEdge 操作。';
  }
  if (patch.version !== 7) return '版本不一致，请基于第 7 版重新生成。';
  const error = checkRelation(patch);
  if (error) return error;
  const {source, relation, target} = patch;
  if (source === write.source && target === write.target && relation === write.relation) {
    return '这条关系已存在，无需重复添加。';
  }
  const name = id => nodes.find(node => node.id === id).name;
  const verb = relation === 'calls' ? '调用' : '写入';
  return `待确认 · 新增「${name(source)} ${verb} ${name(target)}」，其余内容保持不变。`;
}

export default function PatchLab() {
  const [text, setText] = useState(JSON.stringify(draft, null, 2));
  return (
    <div className={styles.lab}>
      <div className={styles.controls}>
        {examples.map(([label, value]) => (
          <button type="button" key={label} onClick={() => setText(JSON.stringify(value, null, 2))}>
            {label}
          </button>
        ))}
      </div>
      <textarea aria-label="编辑 JSON 提案" rows={7} spellCheck="false" value={text}
        onChange={event => setText(event.target.value)} />
      <p role="status">{preview(text)}</p>
    </div>
  );
}
