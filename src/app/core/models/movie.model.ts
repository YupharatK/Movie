export type SearchMode = 'title' | 'partial' | 'imdb';

export interface MovieSummary {
  Title: string;
  Year: string;
  imdbID: string;
  Type: 'movie' | 'series' | 'episode';
  Poster: string;
}

export interface MovieDetail extends MovieSummary {
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  BoxOffice: string;
  Production: string;
}

export interface OmdbSearchRequest {
  query: string;
  mode?: SearchMode;
  page: number;
}

export interface OmdbSearchResponse {
  Search: MovieSummary[];
  totalResults: string;
  Response: 'True' | 'False';
  Error?: string;
  currentPage: number;
  pageSize: number;
}
