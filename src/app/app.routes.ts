import { inject } from '@angular/core';
import { Router, type ActivatedRouteSnapshot, type Routes } from '@angular/router';
import { findLesson, findTopic, loadDetails } from './catalog/catalog';

const library = () => import('./library/library').then((m) => m.Library);
const lessonData = {
  canActivate: [(route: ActivatedRouteSnapshot) => !!findLesson(route.params['id']) || inject(Router).parseUrl('/')],
  resolve: { details: (route: ActivatedRouteSnapshot) => loadDetails(route.params['id']) },
};
export const routes: Routes = [
  { path: 'playground', pathMatch: 'full', redirectTo: 'playground/bubble-sort' },
  {
    path: 'playground/:id',
    ...lessonData,
    loadComponent: () => import('./playground/playground').then(m=>m.Playground),
    title: route => findLesson(route.params['id'])?.title + ' · Playground · AlgoAtlas',
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: library,
    data: { view: 'library' },
    title: 'Algorithm Library · AlgoAtlas',
  },
  {
    path: 'bookmarks',
    loadComponent: library,
    data: { view: 'bookmarks' },
    title: 'Bookmarks · AlgoAtlas',
  },
  {
    path: 'progress',
    loadComponent: library,
    data: { view: 'progress' },
    title: 'My Progress · AlgoAtlas',
  },
  {
    path: 'about',
    loadComponent: () => import('./about/about').then((m) => m.About),
    title: 'About AlgoAtlas',
  },
  {
    path: 'privacy',
    loadComponent: () => import('./privacy/privacy').then((m) => m.Privacy),
    title: 'Privacy policy · AlgoAtlas',
  },
  {
    path: 'topics/:topic',
    loadComponent: library,
    data: { view: 'topic' },
    canActivate: [(route) => !!findTopic(route.params['topic']) || inject(Router).parseUrl('/')],
    title: (route) => findTopic(route.params['topic'])?.name + ' · AlgoAtlas',
  },
  {
    path: 'lessons/:id',
    loadComponent: () => import('./lesson/lesson-page').then((m) => m.LessonPage),
    ...lessonData,
    title: (route) => findLesson(route.params['id'])?.title + ' · AlgoAtlas',
  },
  { path: '**', redirectTo: '' },
];
