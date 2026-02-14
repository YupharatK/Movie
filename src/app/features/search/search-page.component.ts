import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OmdbMockApiService } from '../../core/services/omdb-mock-api.service';
import { MovieSummary, SearchMode } from '../../core/models/movie.model';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-search-page',
  imports: [CommonModule, FormsModule, MovieCardComponent, PaginationComponent],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.css'
})
export class SearchPageComponent {
  query = '';
  searchMode: SearchMode = 'partial';
  isLoading = false;
  error = '';
  movies: MovieSummary[] = [];
  totalResults = 0;
  page = 1;
  readonly pageSize = 10;
  returnTo = '/';

  readonly searchModes: { value: SearchMode; label: string; helper: string }[] = [
    { value: 'partial', label: 'บางส่วนของชื่อเรื่อง', helper: 'เช่น dark, godfather, dune' },
    { value: 'title', label: 'ชื่อเรื่องแบบตรงตัว', helper: 'เช่น Inception' },
    { value: 'imdb', label: 'รหัส IMDb', helper: 'เช่น tt1375666' }
  ];

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly omdb = inject(OmdbMockApiService);
  private readonly destroyRef = inject(DestroyRef);
  private lastRequestId = 0;

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const q = params.get('q')?.trim() ?? '';
      const modeParam = params.get('mode');
      const requestedPage = Number(params.get('page') ?? 1);

      if (modeParam === 'title' || modeParam === 'partial' || modeParam === 'imdb') {
        this.searchMode = modeParam;
      } else {
        this.searchMode = 'partial';
      }

      this.query = q;
      this.page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
      this.returnTo = this.router.url;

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

  onSearch(): void {
    const q = this.query.trim();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: q || null,
        mode: q ? this.searchMode : null,
        page: q ? 1 : null
      },
      queryParamsHandling: ''
    });
  }

  onChangePage(nextPage: number): void {
    if (nextPage === this.page) {
      return;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.query.trim(),
        mode: this.searchMode,
        page: nextPage
      },
      queryParamsHandling: ''
    });
  }

  trackByImdbId(_: number, movie: MovieSummary): string {
    return movie.imdbID;
  }

  get queryPlaceholder(): string {
    return this.searchModes.find((mode) => mode.value === this.searchMode)?.helper ?? '';
  }

  private fetchResults(): void {
    this.isLoading = true;
    this.error = '';
    const requestId = ++this.lastRequestId;

    this.omdb
      .searchMovies({
        query: this.query,
        mode: this.searchMode,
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
