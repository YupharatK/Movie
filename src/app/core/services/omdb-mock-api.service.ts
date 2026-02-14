import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { MOCK_MOVIES } from '../data/mock-movies';
import { MovieDetail, MovieSummary, OmdbSearchRequest, OmdbSearchResponse } from '../models/movie.model';

const PAGE_SIZE = 10;
export const OMDB_API_BASE_URL = 'https://www.omdbapi.com';

@Injectable({ providedIn: 'root' })
export class OmdbMockApiService {
  searchMovies(req: OmdbSearchRequest): Observable<OmdbSearchResponse> {
    const query = req.query.trim().toLowerCase();

    if (!query) {
      return this.withLatency({
        Search: [],
        totalResults: '0',
        Response: 'False',
        Error: 'กรุณาใส่คำค้นหา',
        currentPage: 1,
        pageSize: PAGE_SIZE
      });
    }

    const matched = MOCK_MOVIES.filter((movie) => {
      const title = movie.Title.toLowerCase();
      const imdbID = movie.imdbID.toLowerCase();

      if (req.mode === 'title') {
        return title === query;
      }

      if (req.mode === 'imdb') {
        return imdbID.includes(query);
      }

      return title.includes(query);
    }).sort((a, b) => Number(b.Year.slice(0, 4)) - Number(a.Year.slice(0, 4)));

    const totalResults = matched.length;

    if (!totalResults) {
      return this.withLatency({
        Search: [],
        totalResults: '0',
        Response: 'False',
        Error: 'ไม่พบผลลัพธ์ที่ตรงกับเงื่อนไขที่เลือก',
        currentPage: 1,
        pageSize: PAGE_SIZE
      });
    }

    const maxPage = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
    const currentPage = Math.min(Math.max(req.page, 1), maxPage);
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageData = matched.slice(start, start + PAGE_SIZE).map(this.toSummary);

    return this.withLatency({
      Search: pageData,
      totalResults: String(totalResults),
      Response: 'True',
      currentPage,
      pageSize: PAGE_SIZE
    });
  }

  getMovieById(imdbID: string): Observable<MovieDetail | null> {
    const movie = MOCK_MOVIES.find((item) => item.imdbID.toLowerCase() === imdbID.toLowerCase()) ?? null;
    return this.withLatency(movie);
  }

  private toSummary(movie: MovieDetail): MovieSummary {
    return {
      Title: movie.Title,
      Year: movie.Year,
      imdbID: movie.imdbID,
      Type: movie.Type,
      Poster: movie.Poster
    };
  }

  private withLatency<T>(data: T): Observable<T> {
    const latency = 320 + Math.floor(Math.random() * 700);
    return of(data).pipe(delay(latency));
  }
}
