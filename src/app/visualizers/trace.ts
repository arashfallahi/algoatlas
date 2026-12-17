export type Value = string | number;

interface Marks {
  readonly active: readonly number[];
  readonly done: readonly number[];
}

interface Row extends Marks {
  readonly kind: 'row';
  readonly label: string;
  readonly values: readonly Value[];
}

interface Bars extends Marks {
  readonly kind: 'bars';
  readonly label: string;
  readonly values: readonly number[];
  readonly gap?: number;
  /** These indices exchange values in the following frame. */
  readonly swap?: readonly [number, number];
}

interface Grid extends Marks {
  readonly kind: 'grid';
  readonly label: string;
  readonly values: readonly (readonly Value[])[];
}

/** Node positions are percentages of the available drawing area. */
export type GraphNode = readonly [value: Value, x: number, y: number];
export type GraphEdge = readonly [from: number, to: number, weight?: Value];
type Pair = readonly [from: number, to: number];

export interface Graph extends Marks {
  readonly kind: 'graph';
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly directed: boolean;
  readonly highlight: readonly Pair[];
}

export type View = Row | Bars | Grid | Graph;

export interface Frame {
  readonly message: string;
  readonly views: readonly View[];
}

export function range(start: number, endExclusive: number): number[] {
  return Array.from({ length: endExclusive - start }, (_, i) => start + i);
}

export function frame(message: string, ...views: View[]): Frame {
  return { message, views };
}

// Snapshot the current state so later mutations cannot change earlier steps.
function marks(active: readonly number[], done: readonly number[]): Marks {
  return { active: [...active], done: [...done] };
}

export function row(
  label: string,
  values: readonly Value[],
  active: readonly number[] = [],
  done: readonly number[] = [],
): Row {
  return { kind: 'row', label, values: [...values], ...marks(active, done) };
}

export function bars(
  label: string,
  values: readonly number[],
  active: readonly number[] = [],
  done: readonly number[] = [],
  swap?: Pair,
): Bars {
  return {
    kind: 'bars',
    label,
    values: [...values],
    ...marks(active, done),
    swap: swap && [...swap],
  };
}

/** Grid marks use row-major indices. */
export function grid(
  label: string,
  values: readonly (readonly Value[])[],
  active: readonly number[] = [],
  done: readonly number[] = [],
): Grid {
  return { kind: 'grid', label, values: values.map((line) => [...line]), ...marks(active, done) };
}

export function graph(
  nodes: readonly GraphNode[],
  edges: readonly GraphEdge[],
  active: readonly number[] = [],
  done: readonly number[] = [],
  directed = false,
  highlight: readonly Pair[] = [],
): Graph {
  return {
    kind: 'graph',
    nodes: nodes.map((node) => [...node]),
    edges: edges.map((edge) => [...edge]),
    ...marks(active, done),
    directed,
    highlight: highlight.map((pair) => [...pair]),
  };
}
