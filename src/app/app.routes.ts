import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'ROR Instituições — Diretório global de pesquisa',
    loadComponent: () => import('./pages/directory-page/directory-page').then((m) => m.DirectoryPageComponent),
  },
  {
    path: 'favoritas',
    title: 'Instituições favoritas — ROR Instituições',
    loadComponent: () => import('./pages/favorites-page/favorites-page').then((m) => m.FavoritesPageComponent),
  },
  { path: '**', redirectTo: '' },
];
