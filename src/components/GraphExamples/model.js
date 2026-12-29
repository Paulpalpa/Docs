export const nodes = [
  {id: 'order', kind: 'Service', name: '订单服务'},
  {id: 'payment', kind: 'Service', name: '支付服务'},
  {id: 'ordersDb', kind: 'Database', name: '订单库'},
];

export const write = {source: 'order', relation: 'writes', target: 'ordersDb'};
export const call = {source: 'order', relation: 'calls', target: 'payment'};

export function checkRelation({source, relation, target}) {
  const from = nodes.find(node => node.id === source);
  const to = nodes.find(node => node.id === target);
  if (!from || !to) return '节点不存在，请重新选择。';
  if (source === target) return '这张图只记录不同组件之间的关系。';
  if (from.kind !== 'Service') return '起点应当是发起请求的服务。';
  if (relation === 'calls' && to.kind !== 'Service') return '调用的目标必须是服务。';
  if (relation === 'writes' && to.kind !== 'Database') return '写入的目标必须是数据库。';
  if (!['calls', 'writes'].includes(relation)) return '未知的关系类型。';
  return null;
}
