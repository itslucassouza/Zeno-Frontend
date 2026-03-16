import { afterNextRender, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

const CONSENT_KEY = 'mv_cookie_consent';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cookie-banner.html',
  styleUrl: './cookie-banner.scss',
})
export class CookieBanner {
  protected readonly visible = signal(true);

  constructor() {
    afterNextRender(() => {
      this.visible.set(!localStorage.getItem(CONSENT_KEY));
    });
  }

  protected accept() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CONSENT_KEY, '1');
    }
    this.visible.set(false);
  }
}
