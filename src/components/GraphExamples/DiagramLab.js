import React, {useEffect, useRef, useState} from 'react';
import {nodes, call, write} from './model';
import styles from './styles.module.css';

const initial = {order: {x: .1, y: 98}, payment: {x: .9, y: 28}, ordersDb: {x: .9, y: 168}};
const nodeWidth = 96;

// Store x as a proportion of the available travel so a desktop layout fits a phone.
function snapshot(graph, width) {
  return Object.fromEntries(graph.getNodes().map(node => {
    const {x, y} = node.position();
    return [node.id, {x: x / (width - nodeWidth), y}];
  }));
}

function draw(graph, width, layout) {
  graph.fromJSON({
    nodes: nodes.map(({id, kind, name}) => ({
      id, shape: 'rect', label: name, width: nodeWidth, height: 44, zIndex: 1,
      x: Math.round(layout[id].x * (width - nodeWidth)), y: layout[id].y,
      attrs: {
        body: {
          stroke: kind === 'Database' ? '#249984' : '#477ad7',
          fill: kind === 'Database' ? '#def8ed' : '#e8f1ff',
          rx: 9, ry: 9,
        },
        label: {fill: '#132843', fontSize: 14},
      },
    })),
    edges: [call, write].map(({source, target, relation}) => ({
      id: relation, shape: 'edge', source, target, zIndex: 0,
      labels: [relation],
      attrs: {line: {stroke: '#647ea6', strokeWidth: 1.6}},
    })),
  });
}

export default function DiagramLab() {
  const container = useRef(null);
  const graph = useRef(null);
  const saved = useRef(initial);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('正在加载 X6 画布…');

  useEffect(() => {
    let disposed = false;
    let observer;
    import('@antv/x6').then(({Graph}) => {
      if (disposed) return;
      const el = container.current;
      const wrapper = el.parentElement;
      let width = wrapper.clientWidth;
      const canvas = new Graph({
        container: el, width, height: 240, grid: 1, async: false,
        translating: {restrict: true},
        interacting: {edgeMovable: false, vertexAddable: false, arrowheadMovable: false},
      });
      graph.current = canvas;
      draw(canvas, width, initial);
      canvas.on('node:moved', ({node}) => {
        const {x, y} = node.position();
        setStatus(`${node.id} 移到了 (${Math.round(x)}, ${Math.round(y)})，仍然有 2 条关系。`);
      });
      observer = new ResizeObserver(() => {
        if (width === wrapper.clientWidth || wrapper.clientWidth <= nodeWidth) return;
        const layout = snapshot(canvas, width);
        width = wrapper.clientWidth;
        canvas.resize(width, 240);
        draw(canvas, width, layout);
      });
      observer.observe(wrapper);
      setReady(true);
      setStatus('拖动任意节点，然后保存这次布局。');
    }).catch(() => {
      if (!disposed) setStatus('画布加载失败，刷新后可重试。下方代码也能独立运行。');
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      graph.current?.dispose();
    };
  }, []);

  function save() {
    saved.current = snapshot(graph.current, container.current.clientWidth);
    setStatus('已保存在当前页面。再拖动一次，然后点「还原布局」。');
  }

  function restore(layout, message) {
    draw(graph.current, container.current.clientWidth, layout);
    setStatus(message);
  }

  return (
    <div className={styles.lab}>
      <div className={styles.controls}>
        <button type="button" disabled={!ready} onClick={save}>保存布局</button>
        <button type="button" disabled={!ready} onClick={() => restore(saved.current, '已还原到最近一次保存的位置。')}>还原布局</button>
        <button type="button" disabled={!ready} onClick={() => restore(initial, '已回到初始位置，之前保存的布局仍可还原。')}>初始位置</button>
      </div>
      <div className={styles.canvas} role="group" aria-label="订单架构图">
        <div ref={container} />
      </div>
      <p role="status">{status}</p>
    </div>
  );
}
