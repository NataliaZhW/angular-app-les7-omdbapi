import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movie } from '../models/movie';

import { MovieDetails } from '../models/movie-details';
import { SearchResponse } from '../models/search-response';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiKey = 'a2b07930';
  private baseUrl = 'https://www.omdbapi.com/';

  constructor(private http: HttpClient) { }

  searchMovies(searchTerm: string, page: number = 1): Observable<SearchResponse> {
    const url = `${this.baseUrl}?apikey=${this.apiKey}&s=${encodeURIComponent(searchTerm)}&page=${page}`;
    return this.http.get<SearchResponse>(url);
  }

  getMovieDetails(imdbID: string): Observable<MovieDetails> {
    const url = `${this.baseUrl}?apikey=${this.apiKey}&i=${imdbID}`;
    return this.http.get<MovieDetails>(url);
  }
}