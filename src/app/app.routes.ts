import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { LibraryPage } from './pages/library-page/library-page';
import { FolderPage } from './pages/folder-page/folder-page';
import { ProfilePage } from './pages/profile-page/profile-page';
import { LoginPage } from './pages/login-page/login-page';
import { RegisterPage } from './pages/register-page/register-page';
import { PrivacyPage } from './pages/privacy-page/privacy-page';
import { TermsPage } from './pages/terms-page/terms-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'library' },
  { path: 'login', component: LoginPage, canActivate: [guestGuard] },
  { path: 'register', component: RegisterPage, canActivate: [guestGuard] },
  { path: 'privacy', component: PrivacyPage },
  { path: 'terms', component: TermsPage },
  { path: 'library', component: LibraryPage, canActivate: [authGuard] },
  { path: 'library/:folderId', component: FolderPage, canActivate: [authGuard] },
  { path: 'profile', component: ProfilePage, canActivate: [authGuard] },
  { path: '**', redirectTo: 'library' },
];
