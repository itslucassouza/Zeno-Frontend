import { Component, inject, signal, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { UserProfileService } from '../../core/user-profile.service';
import { AuthService } from '../../core/auth.service';
import { formatBytes } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
})
export class ProfilePage {
  protected readonly profileService = inject(UserProfileService);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly nameInput = signal('');
  protected readonly saving = signal(false);
  protected readonly saveMsg = signal('');
  protected readonly exporting = signal(false);
  protected readonly deleting = signal(false);
  protected readonly showDeleteConfirm = signal(false);

  protected readonly formatBytes = formatBytes;

  constructor() {
    effect(() => {
      const name = this.profileService.name();
      if (name) this.nameInput.set(name);
    });
  }

  protected save(): void {
    const name = this.nameInput().trim() || 'Creator';
    this.saving.set(true);
    this.profileService.updateName(name).subscribe({
      next: () => {
        this.profileService.loadMe();
        this.saveMsg.set('Salvo!');
        this.saving.set(false);
        setTimeout(() => this.saveMsg.set(''), 2000);
      },
      error: () => {
        this.saveMsg.set('Erro ao salvar.');
        this.saving.set(false);
      },
    });
  }

  protected exportData(): void {
    this.exporting.set(true);
    this.http.get(`${environment.apiUrl}/users/me/export`).subscribe({
      next: (data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `myvideos-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
      },
      error: () => this.exporting.set(false),
    });
  }

  protected confirmDelete(): void {
    this.showDeleteConfirm.set(true);
  }

  protected cancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }

  protected deleteAccount(): void {
    this.deleting.set(true);
    this.http.delete(`${environment.apiUrl}/users/me`).subscribe({
      next: () => {
        this.auth.logout();
        this.router.navigate(['/login']);
      },
      error: () => this.deleting.set(false),
    });
  }
}
