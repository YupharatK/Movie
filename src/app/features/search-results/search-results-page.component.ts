import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OmdbApiService } from '../../core/services/omdb-api.service';
import { MovieSummary } from '../../core/models/movie.model';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-search-results-page',
  imports: [CommonModule, MovieCardComponent, PaginationComponent],
  templateUrl: './search-results-page.component.html',
  styleUrl: './search-results-page.component.css'
})
export class SearchResultsPageComponent {
  query = '';
  isLoading = false;
  error = '';
  movies: MovieSummary[] = [];
  totalResults = 0;
  page = 1;
  readonly pageSize = 10;
  returnTo = '/search';

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly omdb = inject(OmdbApiService);
  private readonly destroyRef = inject(DestroyRef);
  private lastRequestId = 0;

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const q = params.get('q')?.trim() ?? '';
      const requestedPage = Number(params.get('page') ?? 1);

      this.query = q;
      this.page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
      this.returnTo = this.router.url || '/search';

      if (!q) {
        this.lastRequestId += 1;
        this.movies = [];
        this.totalResults = 0;
        this.error = '';
        this.isLoading = false;
        return;
      }

      this.fetchResults();
    });
  }

  onChangePage(nextPage: number): void {
    if (nextPage === this.page || !this.query.trim()) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.query.trim(),
        page: nextPage
      },
      queryParamsHandling: ''
    });
  }

  trackByImdbId(_: number, movie: MovieSummary): string {
    return movie.imdbID;
  }

  private fetchResults(): void {
    this.isLoading = true;
    this.error = '';
    const requestId = ++this.lastRequestId;

    this.omdb
      .searchMovies({
        query: this.query,
        page: this.page
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => {
        if (requestId !== this.lastRequestId) {
          return;
        }

        this.isLoading = false;

        if (res.currentPage !== this.page) {
          this.onChangePage(res.currentPage);
          return;
        }

        if (res.Response === 'False') {
          this.movies = [];
          this.totalResults = 0;
          this.error = res.Error ?? 'เกิดข้อผิดพลาดในการค้นหา';
          return;
        }

        this.movies = res.Search;
        this.totalResults = Number(res.totalResults);
      });
  }
}
