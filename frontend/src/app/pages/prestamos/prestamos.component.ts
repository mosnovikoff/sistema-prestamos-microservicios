import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Libro } from '../../models/libro.model';
import { Prestamo } from '../../models/prestamo.model';
import { Usuario } from '../../models/usuario.model';
import { LibrosService } from '../../services/libros.service';
import { PrestamosService } from '../../services/prestamos.service';
import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-prestamos',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './prestamos.component.html',
})
export class PrestamosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usuariosService = inject(UsuariosService);
  private readonly librosService = inject(LibrosService);
  private readonly prestamosService = inject(PrestamosService);

  // Estado como signals: al cambiar con .set() Angular refresca la vista (zoneless)
  usuarios = signal<Usuario[]>([]);
  librosDisponibles = signal<Libro[]>([]);
  librosTodos = signal<Libro[]>([]);
  prestamos = signal<Prestamo[]>([]);
  cargando = signal(false);
  error = signal('');
  exito = signal('');

  // Formulario para registrar un prestamo
  formulario = this.fb.nonNullable.group({
    usuario_id: ['', Validators.required],
    libro_id: ['', Validators.required],
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  /** Carga usuarios, libros (disponibles y todos) e historial en paralelo */
  cargarDatos(): void {
    this.cargando.set(true);
    forkJoin({
      usuarios: this.usuariosService.listar(),
      disponibles: this.librosService.listarDisponibles(),
      todos: this.librosService.listarTodos(),
      prestamos: this.prestamosService.listar(),
    }).subscribe({
      next: ({ usuarios, disponibles, todos, prestamos }) => {
        this.usuarios.set(usuarios);
        this.librosDisponibles.set(disponibles);
        this.librosTodos.set(todos);
        this.prestamos.set(prestamos);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(this.extraerMensaje(err, 'No se pudieron cargar los datos de prestamos'));
        this.cargando.set(false);
      },
    });
  }

  /** Consume POST /prestamos (el backend valida usuario y disponibilidad del libro) */
  registrar(): void {
    this.error.set('');
    this.exito.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.prestamosService.crear(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.exito.set('Prestamo registrado correctamente');
        this.formulario.reset({ usuario_id: '', libro_id: '' });
        this.cargarDatos();
      },
      error: (err) => {
        this.error.set(this.extraerMensaje(err, 'Error al registrar el prestamo'));
      },
    });
  }

  /** Consume PATCH /prestamos/:id/devolver */
  devolver(id: string): void {
    this.error.set('');
    this.exito.set('');

    this.prestamosService.devolver(id).subscribe({
      next: () => {
        this.exito.set('Prestamo devuelto: el libro vuelve a estar disponible');
        this.cargarDatos();
      },
      error: (err) => {
        this.error.set(this.extraerMensaje(err, 'Error al devolver el prestamo'));
      },
    });
  }

  /** Nombre del usuario para mostrar en el historial */
  nombreUsuario(id: string): string {
    return this.usuarios().find((u) => u.id === id)?.nombre ?? id;
  }

  /** Titulo del libro para mostrar en el historial (incluye libros ya no disponibles) */
  tituloLibro(id: string): string {
    const libro = this.librosTodos().find((l) => l.id === id);
    return libro ? `${libro.titulo} (${libro.autor})` : id;
  }

  /** Extrae el mensaje de error que devuelve NestJS (string o arreglo de validacion) */
  private extraerMensaje(err: any, porDefecto: string): string {
    const msg = err?.error?.message;
    return Array.isArray(msg) ? msg.join('. ') : (msg ?? porDefecto);
  }
}
