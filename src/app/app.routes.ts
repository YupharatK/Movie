import { Routes } from '@angular/router';
import { SearchPageComponent } from './features/search/search-page.component';
import { SearchResultsPageComponent } from './features/search-results/search-results-page.component';
import { MovieDetailComponent } from './features/movie-detail/movie-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: SearchPageComponent,
    title: 'Movie Home'
  },
  {
    path: 'search',
    component: SearchResultsPageComponent,
    title: 'Search Results'
  },
  {
    path: 'movie/:id',
    component: MovieDetailComponent,
    title: 'Movie Detail'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
