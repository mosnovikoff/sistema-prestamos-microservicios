import { Routes } from '@angular/router';
import { UsuariosComponent } from './pages/usuarios/usuarios.component';
import { LibrosComponent } from './pages/libros/libros.component';
import { PrestamosComponent } from './pages/prestamos/prestamos.component';

export const routes: Routes = [
  // Ruta inicial -> Usuarios
  { path: '', redirectTo: 'usuarios', pathMatch: 'full' },

  // Las 3 paginas que consumen los microservicios
  { path: 'usuarios', component: UsuariosComponent },
  { path: 'libros', component: LibrosComponent },
  { path: 'prestamos', component: PrestamosComponent },

  // Cualquier ruta desconocida -> Usuarios
  { path: '**', redirectTo: 'usuarios' },
];
