import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  cargando = signal<boolean>(false);
  errorMensaje = signal<string>('');

  async iniciarConGoogle(): Promise<void> {
    this.errorMensaje.set('');
    this.cargando.set(true);

    try {
      const user = await this.authService.loginWithGoogle();
      if (user) {
        if (this.authService.isAdmin()) {
          await this.router.navigate(['/admin']);
        } else {
          await this.router.navigate(['/']);
        }
      }
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        this.errorMensaje.set('Cerraste la ventana de Google antes de completar el acceso.');
      } else if (code === 'auth/popup-blocked') {
        this.errorMensaje.set('El navegador bloqueó la ventana emergente. Permite popups e inténtalo de nuevo.');
      } else {
        this.errorMensaje.set('No se pudo iniciar sesión con Google. Verifica tu configuración de Firebase.');
      }
    } finally {
      this.cargando.set(false);
    }
  }

  async cerrarSesion(): Promise<void> {
    await this.authService.logout();
    this.errorMensaje.set('');
  }
}