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
  readonly steps: readonly string[];
  readonly example: string;
  readonly code: string;
  readonly tip: string;
}
