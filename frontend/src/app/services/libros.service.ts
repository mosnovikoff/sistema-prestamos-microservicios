import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Libro, NuevoLibro } from '../models/libro.model';

@Injectable({ providedIn: 'root' })
export class LibrosService {
  // URL base del microservicio de Libros
  private readonly url = `${environment.apiLibros}/libros`;

  constructor(private readonly http: HttpClient) {}

  /** POST /libros -> registra un libro */
  crear(libro: NuevoLibro): Observable<Libro> {
    return this.http.post<Libro>(this.url, libro);
  }

  /** GET /libros/disponibles -> lista solo los libros disponibles */
  listarDisponibles(): Observable<Libro[]> {
    return this.http.get<Libro[]>(`${this.url}/disponibles`);
  }

  /** GET /libros -> lista todos los libros */
  listarTodos(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.url);
  }
}
