export const difficulties = ['Easy', 'Medium', 'Hard'] as const;
export type Difficulty = (typeof difficulties)[number];

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly difficulty: Difficulty;
  readonly summary: string;
  readonly time: string;
  readonly space: string;
}

export interface LessonDetails {
  readonly intuition: string;
  readonly analysis: string;
  readonly challenge: string;
  /** A runnable expression and a factory for fresh, size-specific inputs. */
  readonly sample: string;
  readonly benchmark: string;
  readonly sizes: readonly number[];
  readonly scenario: string;
  /** Proportional work for the published bound under this input scenario. */
  readonly model: (n: number) => number;
  readonly steps: readonly string[];
  readonly example: string;
  readonly code: string;
  readonly tip: string;
}
