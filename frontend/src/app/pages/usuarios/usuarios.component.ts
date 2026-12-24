import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario } from '../../models/usuario.model';
import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-usuarios',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usuariosService = inject(UsuariosService);

  // Estado como signals: al cambiar con .set() Angular refresca la vista (zoneless)
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  error = signal('');
  exito = signal('');

  // Formulario reactivo con las mismas reglas que el CreateUsuarioDto del backend
  formulario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  /** Consume GET /usuarios */
  cargarUsuarios(): void {
    this.cargando.set(true);
    this.usuariosService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'No se pudo obtener la lista de usuarios');
        this.cargando.set(false);
      },
    });
  }

  /** Consume POST /usuarios */
  registrar(): void {
    this.error.set('');
    this.exito.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.usuariosService.crear(this.formulario.getRawValue()).subscribe({
      next: (usuario) => {
        this.exito.set(`Usuario registrado: ${usuario.nombre}`);
        this.formulario.reset({ nombre: '', email: '' });
        this.cargarUsuarios();
      },
      error: (err) => {
        const msg = err.error?.message;
        this.error.set(Array.isArray(msg) ? msg.join('. ') : (msg ?? 'Error al registrar el usuario'));
      },
    });
  }
}
