import {
  type LucideIcon,
  LucideArrowDownWideNarrow,
  LucideSearch,
  LucideBrackets,
  LucideCaseSensitive,
  LucideLink,
  LucideLayers,
  LucideNetwork,
  LucideWaypoints,
  LucideBlocks,
  LucideTarget,
  LucideUndo2,
  LucideBinary,
} from '@lucide/angular';
import type { Frame } from '../visualizers/trace';
import type { Lesson, LessonDetails } from './lesson';
import { sorting } from './lessons/sorting';
import { searching } from './lessons/searching';
import { arrays } from './lessons/arrays';
import { strings } from './lessons/strings';
import { linkedLists } from './lessons/linked-lists';
import { stacks } from './lessons/stacks';
import { trees } from './lessons/trees';
import { graphs } from './lessons/graphs';
import { dynamicProgramming } from './lessons/dynamic-programming';
import { greedy } from './lessons/greedy';
import { backtracking } from './lessons/backtracking';
import { math } from './lessons/math';

export interface Topic {
  readonly id: string;
  readonly name: string;
  readonly icon: LucideIcon;
  readonly lessons: readonly Lesson[];
  readonly loadTraces: () => Promise<{ traces: Record<string, () => Frame[]> }>;
  readonly load: () => Promise<{ details: Record<string, LessonDetails> }>;
}

export const topics: readonly Topic[] = [
  {
    id: 'sorting',
    name: 'Sorting',
    icon: LucideArrowDownWideNarrow,
    lessons: sorting,
    load: () => import('./lessons/sorting.details'),
    loadTraces: () => import('../visualizers/traces/sorting'),
  },
  {
    id: 'searching',
    name: 'Searching',
    icon: LucideSearch,
    lessons: searching,
    load: () => import('./lessons/searching.details'),
    loadTraces: () => import('../visualizers/traces/searching'),
  },
  {
    id: 'arrays',
    name: 'Arrays & Hashing',
    icon: LucideBrackets,
    lessons: arrays,
    load: () => import('./lessons/arrays.details'),
    loadTraces: () => import('../visualizers/traces/arrays'),
  },
  {
    id: 'strings',
    name: 'Strings',
    icon: LucideCaseSensitive,
    lessons: strings,
    load: () => import('./lessons/strings.details'),
    loadTraces: () => import('../visualizers/traces/strings'),
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    icon: LucideLink,
    lessons: linkedLists,
    load: () => import('./lessons/linked-lists.details'),
    loadTraces: () => import('../visualizers/traces/linked-lists'),
  },
  {
    id: 'stacks',
    name: 'Stacks & Queues',
    icon: LucideLayers,
    lessons: stacks,
    load: () => import('./lessons/stacks.details'),
    loadTraces: () => import('../visualizers/traces/stacks'),
  },
  {
    id: 'trees',
    name: 'Trees & Heaps',
    icon: LucideNetwork,
    lessons: trees,
    load: () => import('./lessons/trees.details'),
    loadTraces: () => import('../visualizers/traces/trees'),
  },
  {
    id: 'graphs',
    name: 'Graphs',
    icon: LucideWaypoints,
    lessons: graphs,
    load: () => import('./lessons/graphs.details'),
    loadTraces: () => import('../visualizers/traces/graphs'),
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    icon: LucideBlocks,
    lessons: dynamicProgramming,
    load: () => import('./lessons/dynamic-programming.details'),
    loadTraces: () => import('../visualizers/traces/dynamic-programming'),
  },
  {
    id: 'greedy',
    name: 'Greedy',
    icon: LucideTarget,
    lessons: greedy,
    load: () => import('./lessons/greedy.details'),
    loadTraces: () => import('../visualizers/traces/greedy'),
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    icon: LucideUndo2,
    lessons: backtracking,
    load: () => import('./lessons/backtracking.details'),
    loadTraces: () => import('../visualizers/traces/backtracking'),
  },
  {
    id: 'math',
    name: 'Math & Bits',
    icon: LucideBinary,
    lessons: math,
    load: () => import('./lessons/math.details'),
    loadTraces: () => import('../visualizers/traces/math'),
  },
];
export type Entry = Lesson & { readonly topic: Topic };

export const entries: readonly Entry[] = topics.flatMap((topic) =>
  topic.lessons.map((lesson) => ({ ...lesson, topic })),
);
const byId = new Map(entries.map((entry) => [entry.id, entry]));
export function findLesson(id: string) {
  return byId.get(id);
}
export function findTopic(id: string) {
  return topics.find((topic) => topic.id === id);
}

export async function loadDetails(id: string) {
  const item = findLesson(id)!;
  const { details } = await item.topic.load();
  return details[id];
}
