import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OmdbMockApiService } from '../../core/services/omdb-mock-api.service';
import { MovieDetail } from '../../core/models/movie.model';

@Component({
  selector: 'app-movie-detail',
  imports: [CommonModule],
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.css'
})
export class MovieDetailComponent {
  movie: MovieDetail | null = null;
  loading = true;
  error = '';
  returnTo = '/';

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly omdb = inject(OmdbMockApiService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((query) => {
      this.returnTo = query.get('returnTo') || '/';
    });

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const imdbID = params.get('id');

      if (!imdbID) {
        this.loading = false;
        this.error = 'ไม่พบรหัสภาพยนตร์';
        return;
      }

      this.loadMovie(imdbID);
    });
  }

  private loadMovie(imdbID: string): void {
    this.loading = true;
    this.error = '';

    this.omdb
      .getMovieById(imdbID)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((movie) => {
        this.loading = false;

        if (!movie) {
          this.error = 'ไม่พบข้อมูลภาพยนตร์ที่เลือก';
          this.movie = null;
          return;
        }

        this.movie = movie;
      });
  }

  goBack(): void {
    void this.router.navigateByUrl(this.returnTo || '/');
  }
}
