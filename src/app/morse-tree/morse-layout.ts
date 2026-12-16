import { MorseNode } from './morse-tree.model';

export interface LayoutNode {
  node: MorseNode;
  x: number;
  y: number;
  isDash: boolean;
  parentX: number | null;
  parentY: number | null;
  parentId: string | null;
  depth: number;
}

// Node radii / half-sizes per depth: [r for circle, hw for rect half-width, hh for rect half-height]
const NODE_SIZE: Array<[number, number, number]> = [
  [11, 15, 8],  // depth 0 — root
  [10, 14, 7],  // depth 1
  [ 9, 13, 7],  // depth 2
  [ 8, 11, 6],  // depth 3
  [ 6,  8, 5],  // depth 4
  [ 5,  7, 4],  // depth 5
];

export function nodeSize(depth: number): [number, number, number] {
  return NODE_SIZE[Math.min(depth, NODE_SIZE.length - 1)];
}

const DEPTH_Y = [30, 110, 200, 295, 400, 500];

function collect(
  node: MorseNode | null,
  xFraction: number,
  halfSpan: number,
  depth: number,
  parentX: number,
  parentY: number,
  parentId: string,
  isDash: boolean,
  out: LayoutNode[],
  viewWidth: number
): void {
  if (!node) return;

  const x = xFraction * viewWidth;
  const y = DEPTH_Y[depth] ?? (depth * 60 + 30);

  out.push({ node, x, y, isDash, parentX, parentY, parentId, depth });

  const childHalf = halfSpan / 2;
  collect(node.dot,  xFraction - childHalf, childHalf, depth + 1, x, y, node.id, false, out, viewWidth);
  collect(node.dash, xFraction + childHalf, childHalf, depth + 1, x, y, node.id, true,  out, viewWidth);
}

export function layoutTree(root: MorseNode, viewWidth: number): LayoutNode[] {
  const out: LayoutNode[] = [];

  const rootX = viewWidth / 2;
  const rootY = DEPTH_Y[0];
  out.push({ node: root, x: rootX, y: rootY, isDash: false, parentX: null, parentY: null, parentId: null, depth: 0 });

  const topHalf = 0.235;
  collect(root.dot,  0.5 - topHalf, topHalf, 1, rootX, rootY, root.id, false, out, viewWidth);
  collect(root.dash, 0.5 + topHalf, topHalf, 1, rootX, rootY, root.id, true,  out, viewWidth);

  return out;
}
