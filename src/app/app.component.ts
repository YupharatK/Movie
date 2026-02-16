import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { OMDB_API_BASE_URL } from './core/config/omdb.config';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  topSearchQuery = '';

  readonly apiBaseUrl = OMDB_API_BASE_URL;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.topSearchQuery = params.get('q') ?? '';
    });
  }

  onTopSearch(): void {
    const q = this.topSearchQuery.trim();

    if (!q) {
      void this.router.navigate(['/']);
      return;
    }

    void this.router.navigate(['/search'], {
      queryParams: {
        q,
        page: 1
      }
    });
  }

  preventDefault(event: Event): void {
    event.preventDefault();
  }
}
