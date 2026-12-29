// Render the existing Mermaid fences at build time. Keep their source available
// to readers and avoid loading a layout engine on every article page.
module.exports = function remarkFlowcharts() {
  return async tree => {
    const charts = tree.children.filter(node =>
      node.type === 'code' && node.lang === 'mermaid' && /^flowchart\s/.test(node.value)
    );
    if (!charts.length) return;
    const {renderMermaidSVG} = await import('beautiful-mermaid');

    function render(code) {
      const svg = renderMermaidSVG(code, {
        bg: '#f7f9fc', fg: '#14294b', accent: '#2454ad', border: '#86a9d8',
        surface: '#eaf2ff', line: '#5376ad', font: 'Microsoft YaHei',
        layerSpacing: 24, padding: 16, transparent: true,
      }).replace(/@import [^\n]+/, '');
      const width = Number(svg.match(/<svg[^>]*\bwidth="([\d.]+)"/)?.[1]);
      return {width, src: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')};
    }

    for (const node of charts) {
      const {src, width} = render(node.value);
      // Reflow long pipelines vertically instead of shrinking the labels on phones.
      const compact = width > 600 && /^flowchart LR\b/.test(node.value)
        ? render(node.value.replace(/^flowchart LR/, 'flowchart TD'))
        : null;
      const source = compact
        ? `<source media="(max-width: 760px), (min-width: 997px) and (max-width: 1199px)" srcSet="${compact.src}" />`
        : '';
      node.type = 'jsx';
      node.value = `<figure className="flowchart">
        <div tabIndex={0} role="region" aria-label="流程图"><picture>${source}<img src="${src}" alt="流程图，文字说明可展开下方源码查看" /></picture></div>
        <details><summary>查看 Mermaid 源码</summary><pre><code>{${JSON.stringify(node.value)}}</code></pre></details>
      </figure>`;
    }
  };
};
