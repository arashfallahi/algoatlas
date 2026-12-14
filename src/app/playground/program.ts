export interface Source {
  readonly code: string;
  readonly sample: string;
  readonly benchmark: string;
}

export interface Program extends Source {
  readonly sizes: readonly number[];
}

export interface Measurement {
  readonly n: number;
  readonly steps: number;
  readonly ms: number;
}

export type RunResult =
  | { kind: 'output'; text: string }
  | { kind: 'error'; section: 'Implementation' | 'Example' | 'Benchmark'; text: string }
  | { kind: 'measurements'; values: readonly Measurement[] };
