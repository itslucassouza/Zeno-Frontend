import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected name = signal('');
  protected email = signal('');
  protected password = signal('');
  protected error = signal('');
  protected loading = signal(false);

  protected submit(): void {
    const name = this.name().trim();
    const email = this.email().trim();
    const password = this.password();

    if (!name || !email || !password) {
      this.error.set('Preencha todos os campos.');
      return;
    }
    if (password.length < 8) {
      this.error.set('A senha deve ter ao menos 8 caracteres.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.register(name, email, password).subscribe({
      next: () => this.router.navigate(['/library']),
      error: (err) => {
        const msg = err.error?.message;
        this.error.set(
          Array.isArray(msg) ? msg[0] : (msg ?? 'Erro ao criar conta. Tente novamente.'),
        );
        this.loading.set(false);
      },
    });
  }
}
