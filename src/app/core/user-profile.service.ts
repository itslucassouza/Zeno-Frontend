import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import type { User } from './models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  readonly user = signal<User | null>(null);
  readonly loading = signal(false);

  readonly name = computed(() => this.user()?.name ?? '');

  readonly storageUsed = computed(() =>
    parseInt(this.user()?.storageUsed ?? '0', 10),
  );

  readonly storageLimit = computed(() =>
    parseInt(this.user()?.subscription?.plan.storageLimitBytes ?? '0', 10),
  );

  readonly usedPercent = computed(() => {
    const limit = this.storageLimit();
    if (limit <= 0) return 0;
    return Math.min(100, (this.storageUsed() / limit) * 100);
  });

  readonly remainingBytes = computed(() =>
    Math.max(0, this.storageLimit() - this.storageUsed()),
  );

  readonly planName = computed(
    () => this.user()?.subscription?.plan.displayName ?? 'Basic',
  );

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.loadMe();
      } else {
        this.user.set(null);
      }
    });
  }

  loadMe(): void {
    this.loading.set(true);
    this.http.get<User>(`${environment.apiUrl}/users/me`).subscribe({
      next: (user) => {
        this.user.set(user);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  updateName(name: string) {
    return this.http.put<{ id: string; name: string }>(
      `${environment.apiUrl}/users/me`,
      { name },
    );
  }
}
