import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected email = signal('');
  protected password = signal('');
  protected error = signal('');
  protected loading = signal(false);

  protected submit(): void {
    const email = this.email().trim();
    const password = this.password();

    if (!email || !password) {
      this.error.set('Preencha todos os campos.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/library']),
      error: (err) => {
        this.error.set(err.error?.message ?? 'Email ou senha inválidos.');
        this.loading.set(false);
      },
    });
  }
}
