import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OmdbApiService } from '../../core/services/omdb-api.service';
import { MovieSummary } from '../../core/models/movie.model';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';

@Component({
  selector: 'app-search-page',
  imports: [CommonModule, MovieCardComponent],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.css'
})
export class SearchPageComponent {
  showcaseLoading = true;
  showcaseError = '';
  showcaseMovies: MovieSummary[] = [];
  heroIndex = 0;

  private readonly router = inject(Router);
  private readonly omdb = inject(OmdbApiService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.loadShowcase();
  }

  get featuredMovie(): MovieSummary | null {
    if (!this.showcaseMovies.length) {
      return null;
    }

    return this.showcaseMovies[this.heroIndex];
  }

  get upNextMovies(): MovieSummary[] {
    const total = this.showcaseMovies.length;
    if (total <= 1) {
      return [];
    }

    const maxItems = Math.min(4, total - 1);
    return Array.from({ length: maxItems }, (_, idx) => this.showcaseMovies[(this.heroIndex + idx + 1) % total]);
  }

  get homeMovies(): MovieSummary[] {
    return this.showcaseMovies.slice(0, 12);
  }

  nextHero(): void {
    if (!this.showcaseMovies.length) {
      return;
    }

    this.heroIndex = (this.heroIndex + 1) % this.showcaseMovies.length;
  }

  prevHero(): void {
    if (!this.showcaseMovies.length) {
      return;
    }

    this.heroIndex = (this.heroIndex - 1 + this.showcaseMovies.length) % this.showcaseMovies.length;
  }

  pinHero(movie: MovieSummary): void {
    const index = this.showcaseMovies.findIndex((item) => item.imdbID === movie.imdbID);
    if (index >= 0) {
      this.heroIndex = index;
    }
  }

  goToMovie(movie: MovieSummary | null): void {
    if (!movie) {
      return;
    }

    void this.router.navigate(['/movie', movie.imdbID], {
      queryParams: {
        returnTo: '/'
      }
    });
  }

  trackByImdbId(_: number, movie: MovieSummary): string {
    return movie.imdbID;
  }

  private loadShowcase(): void {
    this.showcaseLoading = true;
    this.showcaseError = '';

    this.omdb
      .getShowcaseMovies()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        this.showcaseLoading = false;
        this.showcaseMovies = list.filter((movie) => movie.imdbID !== 'N/A');
        this.heroIndex = 0;

        if (!this.showcaseMovies.length) {
          this.showcaseError = 'ไม่สามารถโหลดข้อมูลจาก OMDb API ได้';
        }
      });
  }
}
