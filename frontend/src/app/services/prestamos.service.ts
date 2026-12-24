import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NuevoPrestamo, Prestamo } from '../models/prestamo.model';

@Injectable({ providedIn: 'root' })
export class PrestamosService {
  // URL base del microservicio de Prestamos
  private readonly url = `${environment.apiPrestamos}/prestamos`;

  constructor(private readonly http: HttpClient) {}

  /** POST /prestamos -> registra un prestamo (el backend valida usuario y libro) */
  crear(prestamo: NuevoPrestamo): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.url, prestamo);
  }

  /** GET /prestamos -> historial de prestamos */
  listar(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(this.url);
  }

  /** PATCH /prestamos/:id/devolver -> marca el prestamo como DEVUELTO */
  devolver(id: string): Observable<Prestamo> {
    return this.http.patch<Prestamo>(`${this.url}/${id}/devolver`, {});
  }
}
