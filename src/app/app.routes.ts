import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'noticias' },
  {
    path: 'noticias',
    title: 'Notícias · Órbita News',
    loadComponent: () => import('./features/noticias/noticias-page').then((m) => m.NoticiasPage),
  },
  {
    path: 'noticias/:id',
    title: 'Detalhe da notícia · Órbita News',
    loadComponent: () => import('./features/detalhe/detalhe-page').then((m) => m.DetalhePage),
  },
  {
    path: 'blogs',
    title: 'Blogs · Órbita News',
    data: {
      kind: 'blogs',
      heading: 'Blogs',
      description: 'Publicações de blogs de agências espaciais, empresas e entusiastas.',
    },
    loadComponent: () => import('./features/feed/feed-page').then((m) => m.FeedPage),
  },
  {
    path: 'relatorios',
    title: 'Relatórios · Órbita News',
    data: {
      kind: 'reports',
      heading: 'Relatórios',
      description: 'Relatórios técnicos e atualizações oficiais de missões espaciais.',
    },
    loadComponent: () => import('./features/feed/feed-page').then((m) => m.FeedPage),
  },
  {
    path: 'salvos',
    title: 'Salvos · Órbita News',
    loadComponent: () => import('./features/salvos/salvos-page').then((m) => m.SalvosPage),
  },
  { path: '**', redirectTo: 'noticias' },
];
