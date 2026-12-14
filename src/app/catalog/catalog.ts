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
  readonly load: () => Promise<{ details: Record<string, LessonDetails> }>;
}

export const topics: readonly Topic[] = [
  {
    id: 'sorting',
    name: 'Sorting',
    icon: LucideArrowDownWideNarrow,
    lessons: sorting,
    load: () => import('./lessons/sorting.details'),
  },
  {
    id: 'searching',
    name: 'Searching',
    icon: LucideSearch,
    lessons: searching,
    load: () => import('./lessons/searching.details'),
  },
  {
    id: 'arrays',
    name: 'Arrays & Hashing',
    icon: LucideBrackets,
    lessons: arrays,
    load: () => import('./lessons/arrays.details'),
  },
  {
    id: 'strings',
    name: 'Strings',
    icon: LucideCaseSensitive,
    lessons: strings,
    load: () => import('./lessons/strings.details'),
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    icon: LucideLink,
    lessons: linkedLists,
    load: () => import('./lessons/linked-lists.details'),
  },
  {
    id: 'stacks',
    name: 'Stacks & Queues',
    icon: LucideLayers,
    lessons: stacks,
    load: () => import('./lessons/stacks.details'),
  },
  {
    id: 'trees',
    name: 'Trees & Heaps',
    icon: LucideNetwork,
    lessons: trees,
    load: () => import('./lessons/trees.details'),
  },
  {
    id: 'graphs',
    name: 'Graphs',
    icon: LucideWaypoints,
    lessons: graphs,
    load: () => import('./lessons/graphs.details'),
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    icon: LucideBlocks,
    lessons: dynamicProgramming,
    load: () => import('./lessons/dynamic-programming.details'),
  },
  {
    id: 'greedy',
    name: 'Greedy',
    icon: LucideTarget,
    lessons: greedy,
    load: () => import('./lessons/greedy.details'),
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    icon: LucideUndo2,
    lessons: backtracking,
    load: () => import('./lessons/backtracking.details'),
  },
  {
    id: 'math',
    name: 'Math & Bits',
    icon: LucideBinary,
    lessons: math,
    load: () => import('./lessons/math.details'),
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
