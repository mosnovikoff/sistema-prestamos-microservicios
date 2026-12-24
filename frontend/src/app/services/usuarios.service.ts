import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NuevoUsuario, Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  // URL base del microservicio de Usuarios
  private readonly url = `${environment.apiUsuarios}/usuarios`;

  constructor(private readonly http: HttpClient) {}

  /** POST /usuarios -> registra un usuario */
  crear(usuario: NuevoUsuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, usuario);
  }

  /** GET /usuarios -> lista todos los usuarios registrados */
  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.url);
  }
}
