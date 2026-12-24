import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Libro } from '../../models/libro.model';
import { LibrosService } from '../../services/libros.service';

@Component({
  selector: 'app-libros',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './libros.component.html',
})
export class LibrosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly librosService = inject(LibrosService);

  // Estado como signals: al cambiar con .set() Angular refresca la vista (zoneless)
  libros = signal<Libro[]>([]);
  cargando = signal(false);
  error = signal('');
  exito = signal('');

  // Formulario reactivo con las mismas reglas que el CreateLibroDto del backend
  formulario = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    autor: ['', [Validators.required, Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    this.cargarDisponibles();
  }

  /** Consume GET /libros/disponibles */
  cargarDisponibles(): void {
    this.cargando.set(true);
    this.librosService.listarDisponibles().subscribe({
      next: (libros) => {
        this.libros.set(libros);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'No se pudo obtener la lista de libros');
        this.cargando.set(false);
      },
    });
  }

  /** Consume POST /libros */
  registrar(): void {
    this.error.set('');
    this.exito.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.librosService.crear(this.formulario.getRawValue()).subscribe({
      next: (libro) => {
        this.exito.set(`Libro registrado: ${libro.titulo}`);
        this.formulario.reset({ titulo: '', autor: '' });
        this.cargarDisponibles();
      },
      error: (err) => {
        const msg = err.error?.message;
        this.error.set(Array.isArray(msg) ? msg.join('. ') : (msg ?? 'Error al registrar el libro'));
      },
    });
  }
}
