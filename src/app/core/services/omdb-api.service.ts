import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { OMDB_API_BASE_URL, OMDB_API_KEY } from '../config/omdb.config';
import { MovieDetail, MovieSummary, OmdbSearchRequest, OmdbSearchResponse, SearchMode } from '../models/movie.model';

const PAGE_SIZE = 10;

interface OmdbApiSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

interface OmdbApiSearchResponse {
  Search?: OmdbApiSearchItem[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

interface OmdbApiMovieResponse {
  Title?: string;
  Year?: string;
  Rated?: string;
  Released?: string;
  Runtime?: string;
  Genre?: string;
  Director?: string;
  Writer?: string;
  Actors?: string;
  Plot?: string;
  Language?: string;
  Country?: string;
  Awards?: string;
  Poster?: string;
  Metascore?: string;
  imdbRating?: string;
  imdbVotes?: string;
  imdbID?: string;
  Type?: string;
  BoxOffice?: string;
  Production?: string;
  Response: 'True' | 'False';
  Error?: string;
}

@Injectable({ providedIn: 'root' })
export class OmdbApiService {
  private readonly http = inject(HttpClient);
  private readonly showcaseKeywords = ['batman', 'avengers', 'harry', 'star', 'mission'];

  searchMovies(req: OmdbSearchRequest): Observable<OmdbSearchResponse> {
    const rawQuery = req.query.trim();

    if (!rawQuery) {
      return of(this.failResponse('กรุณาใส่คำค้นหา'));
    }

    if (!this.hasApiKey()) {
      return of(this.failResponse('ไม่พบ OMDb API key กรุณาตรวจสอบไฟล์ config'));
    }

    const resolvedMode = this.detectMode(rawQuery, req.mode);
    const normalizedQuery = this.normalizeQuery(rawQuery, resolvedMode);

    if (resolvedMode === 'imdb') {
      return this.searchSingleMovie('i', normalizedQuery, 'ไม่พบข้อมูลจาก IMDb ID');
    }

    if (resolvedMode === 'title') {
      return this.searchSingleMovie('t', normalizedQuery, 'ไม่พบชื่อเรื่องแบบตรงตัว');
    }

    return this.searchPartialWithFallback(normalizedQuery, req.page);
  }

  getMovieById(imdbID: string): Observable<MovieDetail | null> {
    const id = imdbID.trim();

    if (!id || !this.hasApiKey()) {
      return of(null);
    }

    const params = this.baseParams().set('i', id).set('plot', 'full');

    return this.http.get<OmdbApiMovieResponse>(OMDB_API_BASE_URL, { params }).pipe(
      map((res) => {
        if (res.Response === 'False') {
          return null;
        }

        return this.toMovieDetail(res);
      }),
      catchError(() => of(null))
    );
  }

  getShowcaseMovies(): Observable<MovieSummary[]> {
    if (!this.hasApiKey()) {
      return of([]);
    }

    const requests = this.showcaseKeywords.map((keyword) => this.searchByPartial(keyword, 1));

    return forkJoin(requests).pipe(
      map((groups) => {
        const seen = new Set<string>();
        const flattened = groups.flat();
        const deduped: MovieSummary[] = [];

        for (const movie of flattened) {
          if (seen.has(movie.imdbID)) {
            continue;
          }

          seen.add(movie.imdbID);
          deduped.push(movie);
        }

        return deduped.slice(0, 18);
      }),
      catchError(() => of([]))
    );
  }

  private searchPartialWithFallback(query: string, page: number): Observable<OmdbSearchResponse> {
    const safePage = Math.max(1, page);
    const params = this.baseParams().set('s', query).set('page', String(safePage));

    return this.http.get<OmdbApiSearchResponse>(OMDB_API_BASE_URL, { params }).pipe(
      switchMap((res) => {
        const hasSearchResults = res.Response === 'True' && (res.Search?.length ?? 0) > 0;
        if (hasSearchResults) {
          return of({
            Search: (res.Search ?? []).map((item) => this.toSummary(item)),
            totalResults: res.totalResults ?? String(res.Search?.length ?? 0),
            Response: 'True',
            currentPage: safePage,
            pageSize: PAGE_SIZE
          } satisfies OmdbSearchResponse);
        }

        if (safePage > 1) {
          return of(this.failResponse(res.Error ?? 'ไม่พบผลลัพธ์ในหน้านี้'));
        }

        return this.searchSingleMovie('t', query, res.Error ?? 'ไม่พบผลลัพธ์ที่ค้นหา');
      }),
      catchError(() => of(this.failResponse('ไม่สามารถเชื่อมต่อ OMDb API ได้')))
    );
  }

  private searchByPartial(query: string, page: number): Observable<MovieSummary[]> {
    const params = this.baseParams().set('s', query).set('page', String(Math.max(1, page)));
    return this.http.get<OmdbApiSearchResponse>(OMDB_API_BASE_URL, { params }).pipe(
      map((res) => {
        if (res.Response === 'False') {
          return [];
        }

        return (res.Search ?? []).map((item) => this.toSummary(item));
      }),
      catchError(() => of([]))
    );
  }

  private searchSingleMovie(
    field: 'i' | 't',
    query: string,
    fallbackError: string
  ): Observable<OmdbSearchResponse> {
    const params = this.baseParams().set(field, query);

    return this.http.get<OmdbApiMovieResponse>(OMDB_API_BASE_URL, { params }).pipe(
      map((res) => {
        if (res.Response === 'False') {
          return this.failResponse(res.Error ?? fallbackError);
        }

        const summary = this.toSummaryFromMovie(res);

        return {
          Search: [summary],
          totalResults: '1',
          Response: 'True',
          currentPage: 1,
          pageSize: PAGE_SIZE
        } satisfies OmdbSearchResponse;
      }),
      catchError(() => of(this.failResponse('ไม่สามารถเชื่อมต่อ OMDb API ได้')))
    );
  }

  private detectMode(query: string, manualMode?: SearchMode): SearchMode {
    if (manualMode) {
      return manualMode;
    }

    if (/^tt\d{5,}$/i.test(query)) {
      return 'imdb';
    }

    return 'partial';
  }

  private normalizeQuery(query: string, mode: SearchMode): string {
    if (mode !== 'title') {
      return query;
    }

    if (query.startsWith('"') && query.endsWith('"') && query.length > 1) {
      return query.slice(1, -1).trim();
    }

    return query;
  }

  private hasApiKey(): boolean {
    return Boolean(OMDB_API_KEY);
  }

  private baseParams(): HttpParams {
    return new HttpParams().set('apikey', OMDB_API_KEY);
  }

  private failResponse(errorMessage: string): OmdbSearchResponse {
    return {
      Search: [],
      totalResults: '0',
      Response: 'False',
      Error: errorMessage,
      currentPage: 1,
      pageSize: PAGE_SIZE
    };
  }

  private toSummary(item: OmdbApiSearchItem): MovieSummary {
    return {
      Title: item.Title,
      Year: item.Year,
      imdbID: item.imdbID,
      Type: this.normalizeType(item.Type),
      Poster: item.Poster || 'N/A'
    };
  }

  private toSummaryFromMovie(item: OmdbApiMovieResponse): MovieSummary {
    return {
      Title: item.Title ?? 'Unknown Title',
      Year: item.Year ?? 'N/A',
      imdbID: item.imdbID ?? 'N/A',
      Type: this.normalizeType(item.Type),
      Poster: item.Poster || 'N/A'
    };
  }

  private toMovieDetail(item: OmdbApiMovieResponse): MovieDetail {
    return {
      Title: item.Title ?? 'Unknown Title',
      Year: item.Year ?? 'N/A',
      imdbID: item.imdbID ?? 'N/A',
      Type: this.normalizeType(item.Type),
      Poster: item.Poster || 'N/A',
      Rated: item.Rated ?? 'N/A',
      Released: item.Released ?? 'N/A',
      Runtime: item.Runtime ?? 'N/A',
      Genre: item.Genre ?? 'N/A',
      Director: item.Director ?? 'N/A',
      Writer: item.Writer ?? 'N/A',
      Actors: item.Actors ?? 'N/A',
      Plot: item.Plot ?? 'N/A',
      Language: item.Language ?? 'N/A',
      Country: item.Country ?? 'N/A',
      Awards: item.Awards ?? 'N/A',
      Metascore: item.Metascore ?? 'N/A',
      imdbRating: item.imdbRating ?? 'N/A',
      imdbVotes: item.imdbVotes ?? 'N/A',
      BoxOffice: item.BoxOffice ?? 'N/A',
      Production: item.Production ?? 'N/A'
    };
  }

  private normalizeType(value: string | undefined): 'movie' | 'series' | 'episode' {
    if (value === 'series' || value === 'episode') {
      return value;
    }

    return 'movie';
  }
}
