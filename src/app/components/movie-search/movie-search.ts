import { Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { MovieService } from '../../services/movie';
import { Movie } from '../../models/movie';
import { MovieDetails } from '../../models/movie-details';
import { SearchResponse } from '../../models/search-response';

@Component({
  selector: 'app-movie-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './movie-search.html',
  styleUrl: './movie-search.css'
})

export class MovieSearchComponent implements OnInit {
  searchControl = new FormControl('');
  movies: Movie[] = [];
  currentPage = 1;
  totalResults = 0;
  itemsPerPage = 10;
  loading = false;
  error = '';
  selectedMovie: MovieDetails | null = null;

  constructor(private movieService: MovieService) {}

  ngOnInit() {
    this.setupSearch();
  }

  private setupSearch() {
    this.searchControl.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(searchTerm => {
        this.loading = true;
        this.error = '';
        if (searchTerm && searchTerm.length > 2) {
          return this.movieService.searchMovies(searchTerm);
        } else {
          this.movies = [];
          this.totalResults = 0;
          return [];
        }
      })
    ).subscribe({
      next: (response: SearchResponse) => {
        this.loading = false;
        if (response && response.Search) {
          this.movies = response.Search;
          this.totalResults = parseInt(response.totalResults);
        } else {
          this.movies = [];
          this.totalResults = 0;
          if (response && response.Error) {
            this.error = response.Error;
          }
        }
      },
      error: (error: any) => {
        this.loading = false;
        this.error = 'Произошла ошибка при поиске фильмов';
        console.error('Search error:', error);
      }
    });
  }

  searchMovies(page: number = 1) {
    const searchTerm = this.searchControl.value;
    if (searchTerm && searchTerm.length > 2) {
      this.loading = true;
      this.currentPage = page;
      
      this.movieService.searchMovies(searchTerm, page).subscribe({
        next: (response: SearchResponse) => {
          this.loading = false;
          this.movies = response.Search || [];
          this.totalResults = parseInt(response.totalResults);
        },
        error: (error: any) => {
          this.loading = false;
          this.error = 'Произошла ошибка при поиске фильмов';
          console.error('Search error:', error);
        }
      });
    }
  }

  showMovieDetails(imdbID: string) {
    this.movieService.getMovieDetails(imdbID).subscribe({
      next: (movieDetails: MovieDetails) => {
        this.selectedMovie = movieDetails;
      },
      error: (error: any) => {
        console.error('Error fetching movie details:', error);
      }
    });
  }

  closeMovieDetails() {
    this.selectedMovie = null;
  }

  get totalPages(): number {
    return Math.ceil(this.totalResults / this.itemsPerPage);
  }

  get pages(): number[] {
    const pages = [];
    const totalPages = this.totalPages;
    const currentPage = this.currentPage;
    
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      pages.push(i);
    }
    
    return pages;
  }
}